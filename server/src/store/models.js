import { DataTypes } from 'sequelize';

// Use only portable column types, so the app works on MySQL and PostgreSQL
export function defineModels(sequelize) {
  const options = { timestamps: true, createdAt: 'created_at', updatedAt: false };
  const image_url = { type: DataTypes.STRING(500), allowNull: false };

  // A kind of room, such as "Forest Room". The hotel can have several rooms of one type.
  const RoomType = sequelize.define('room_type', {
    name: { type: DataTypes.STRING(120), allowNull: false },
    description: { type: DataTypes.STRING(500), allowNull: false },
    image_url,
    price: { type: DataTypes.DECIMAL(12, 2), allowNull: false }, // per night
    size_m2: { type: DataTypes.INTEGER, allowNull: false },
    max_guests: { type: DataTypes.INTEGER, allowNull: false },
    beds: { type: DataTypes.INTEGER, allowNull: false },
    available: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 1 }, // how many of these rooms; 0 hides the type
  }, { ...options, tableName: 'room_types' });

  const Service = sequelize.define('service', {
    icon: { type: DataTypes.STRING(20), allowNull: false }, // a name from client/src/components/Icon.jsx
    title: { type: DataTypes.STRING(80), allowNull: false },
    text: { type: DataTypes.STRING(300), allowNull: false },
  }, { ...options, tableName: 'services' });

  // Blog posts, shown under "Days to remember"
  const Post = sequelize.define('post', {
    tag: { type: DataTypes.STRING(40), allowNull: false },
    title: { type: DataTypes.STRING(120), allowNull: false },
    summary: { type: DataTypes.STRING(300), allowNull: false },
    body: { type: DataTypes.TEXT, allowNull: false },
    image_url,
  }, { ...options, tableName: 'posts' });

  // The photos under "Keep in touch"
  const GalleryPhoto = sequelize.define('gallery_photo', {
    alt: { type: DataTypes.STRING(150), allowNull: false },
    image_url,
  }, { ...options, tableName: 'gallery_photos' });

  // Uploaded photo files. They are in the database because files on the server can be lost in a deployment.
  const Photo = sequelize.define('photo', {
    type: { type: DataTypes.STRING(20), allowNull: false },
    data: { type: DataTypes.BLOB('medium'), allowNull: false },
  }, { ...options, tableName: 'photos' });

  // Always one row, with id 1. It also marks that the sample content was added.
  const HotelInfo = sequelize.define('hotel_info', {
    email: { type: DataTypes.STRING(190), allowNull: false },
    phone: { type: DataTypes.STRING(25), allowNull: false },
    address: { type: DataTypes.STRING(300), allowNull: false },
  }, { ...options, tableName: 'hotel_info' });

  const Subscriber = sequelize.define('subscriber', {
    email: { type: DataTypes.STRING(190), allowNull: false, unique: true },
  }, { ...options, tableName: 'subscribers' });

  const User = sequelize.define('user', {
    role: { type: DataTypes.STRING(10), allowNull: false },
    admin_slot: { type: DataTypes.INTEGER, unique: true }, // 1 for the admin. Being unique, it makes a second admin impossible.
    username: { type: DataTypes.STRING(30), allowNull: false, unique: true },
    email: { type: DataTypes.STRING(190), allowNull: false, unique: true },
    password_hash: { type: DataTypes.STRING(200), allowNull: false },
  }, { ...options, tableName: 'users' });

  const Session = sequelize.define('session', {
    id: { type: DataTypes.STRING(64), primaryKey: true }, // hash of the token in the cookie
    expires_at: { type: DataTypes.DATE, allowNull: false },
  }, { ...options, tableName: 'sessions' });

  // Deleting a user also ends their sessions
  Session.belongsTo(User, { as: 'user', foreignKey: { name: 'user_id', allowNull: false }, onDelete: 'CASCADE' });

  return { RoomType, Service, Post, GalleryPhoto, Photo, HotelInfo, Subscriber, User, Session };
}
