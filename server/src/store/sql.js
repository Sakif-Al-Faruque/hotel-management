import { DataTypes, Op, Sequelize } from 'sequelize';
import { HttpError } from '../validate.js';
import { defineModels } from './models.js';
import { sampleContent } from './sampleData.js';

const isLocal = (host) => ['localhost', '127.0.0.1', '::1'].includes(host);

export const DIALECTS = {
  mysql: {
    port: 3306,
    missingDatabase: 'ER_BAD_DB_ERROR',
    adminDatabase: undefined, // MySQL can connect without choosing a database
    createOptions: { charset: 'utf8mb4', collate: 'utf8mb4_unicode_ci' },
    // Needed for MySQL 8 logins without TLS; only safe on the same computer
    dialectOptions: (host) => (isLocal(host) ? { allowPublicKeyRetrieval: true } : {}),
  },
  postgres: {
    port: 5432,
    missingDatabase: '3D000',
    adminDatabase: 'postgres',
    createOptions: {},
    dialectOptions: () => ({}),
  },
};

const connect = ({ dialect, host, port, user, password }, database) =>
  new Sequelize(database, user, password, {
    dialect,
    host,
    port,
    logging: false,
    pool: { max: 10 },
    dialectOptions: DIALECTS[dialect].dialectOptions(host),
  });

async function createDatabase(config) {
  const { adminDatabase, createOptions } = DIALECTS[config.dialect];
  const admin = connect(config, adminDatabase);
  try {
    await admin.getQueryInterface().createDatabase(config.database, createOptions);
  } finally {
    await admin.close();
  }
}

export async function createSqlStore(config) {
  let sequelize = connect(config, config.database);
  try {
    try {
      await sequelize.authenticate();
    } catch (err) {
      if (err.original?.code !== DIALECTS[config.dialect].missingDatabase) throw err;
      await sequelize.close();
      await createDatabase(config);
      sequelize = connect(config, config.database);
    }
    const models = defineModels(sequelize);
    await sequelize.sync(); // creates missing tables; never changes existing ones
    await addMissingColumns(sequelize, models);
    await addSampleContent(sequelize, models);
    return buildStore(sequelize, models);
  } catch (err) {
    await sequelize.close().catch(() => {});
    throw err;
  }
}

// For databases from before the column existed, which sync() doesn't change
async function addMissingColumns(sequelize, { RoomType }) {
  const db = sequelize.getQueryInterface();
  if ('available' in (await db.describeTable(RoomType.tableName))) return;
  await db.addColumn(RoomType.tableName, 'available', { type: DataTypes.INTEGER, allowNull: false, defaultValue: 1 });
  console.log(`[db] Added column available to ${RoomType.tableName}`);
}

const collections = ({ RoomType, Service, Post, GalleryPhoto }) => ({ rooms: RoomType, services: Service, posts: Post, gallery: GalleryPhoto });

// Only once: afterwards, content the admin deleted must stay deleted
async function addSampleContent(sequelize, models) {
  if (await models.HotelInfo.count()) return;
  await sequelize.transaction(async (transaction) => {
    for (const [name, Model] of Object.entries(collections(models))) {
      if (!(await Model.count({ transaction }))) await Model.bulkCreate(sampleContent[name], { transaction });
    }
    await models.HotelInfo.create({ id: 1, email: '', phone: '', address: '' }, { transaction });
  });
}

const plain = (row) => (row ? row.get({ plain: true }) : null);
// MySQL returns DECIMAL as text
const contentRow = (row) => ('price' in row ? { ...row, price: Number(row.price) } : row);

// Every query of the app lives here
function buildStore(sequelize, models) {
  const { Photo, HotelInfo, Subscriber, User, Session } = models;
  const MODELS = collections(models);
  const ORDER = { rooms: [['price', 'ASC'], ['id', 'ASC']], services: [['id', 'ASC']], posts: [['id', 'DESC']], gallery: [['id', 'DESC']] };

  const list = async (name) => (await MODELS[name].findAll({ order: ORDER[name], raw: true })).map(contentRow);

  const getHotelInfo = () => HotelInfo.findByPk(1, { attributes: ['email', 'phone', 'address'], raw: true });

  // Deletes an uploaded photo once nothing shows it any more
  async function dropUnusedPhoto(url, transaction) {
    const id = /^\/api\/photos\/(\d+)$/.exec(url || '')?.[1];
    if (!id) return;
    for (const Model of Object.values(MODELS)) {
      if ('image_url' in Model.getAttributes() && (await Model.count({ where: { image_url: url }, transaction }))) return;
    }
    await Photo.destroy({ where: { id }, transaction });
  }

  return {
    // ---- Website content ----
    async getSite() {
      const [hotel, rooms, services, posts, gallery] = await Promise.all([getHotelInfo(), ...Object.keys(MODELS).map(list)]);
      return { hotel, rooms, services, posts, gallery };
    },
    async saveHotelInfo(values) {
      await HotelInfo.update(values, { where: { id: 1 } });
      return getHotelInfo();
    },
    createContent: async (name, values) => contentRow(plain(await MODELS[name].create(values))),
    updateContent: (name, id, values) =>
      sequelize.transaction(async (transaction) => {
        const row = await MODELS[name].findByPk(id, { transaction, lock: transaction.LOCK.UPDATE });
        if (!row) return null;
        const oldPhoto = row.image_url;
        await row.update(values, { transaction });
        if (oldPhoto !== row.image_url) await dropUnusedPhoto(oldPhoto, transaction);
        return contentRow(plain(row));
      }),
    deleteContent: (name, id) =>
      sequelize.transaction(async (transaction) => {
        const row = await MODELS[name].findByPk(id, { transaction, lock: transaction.LOCK.UPDATE });
        if (!row) return false;
        await row.destroy({ transaction });
        await dropUnusedPhoto(row.image_url, transaction);
        return true;
      }),

    createPhoto: async (values) => (await Photo.create(values)).id,
    getPhoto: (id) => Photo.findByPk(id, { raw: true }),

    // Signing up twice is fine: the address is kept once
    addSubscriber: async (values) => {
      await Subscriber.findOrCreate({ where: values });
    },

    // ---- Accounts ----
    hasAdmin: async () => (await User.count({ where: { role: 'admin' } })) > 0,
    findUserByLogin: async (login) => plain(await User.findOne({ where: { [login.includes('@') ? 'email' : 'username']: login } })),
    async createAdmin(values) {
      try {
        return plain(await User.create({ ...values, role: 'admin', admin_slot: 1 }));
      } catch (err) {
        // Two requests at the same moment: the database accepted only the first
        if (err.name === 'SequelizeUniqueConstraintError') throw new HttpError(403, 'An admin is already registered. Please log in.');
        throw err;
      }
    },
    createSession: (values) => Session.create(values),
    async getSessionUser(id, now) {
      const session = await Session.findOne({ where: { id, expires_at: { [Op.gt]: now } }, include: { model: User, as: 'user' } });
      return plain(session?.user);
    },
    deleteSession: (id) => Session.destroy({ where: { id } }),
    deleteExpiredSessions: (now) => Session.destroy({ where: { expires_at: { [Op.lte]: now } } }),
  };
}
