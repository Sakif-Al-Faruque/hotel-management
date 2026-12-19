import '../env.js';
import { createSqlStore, DIALECTS } from './sql.js';

// DB_CONNECTION_URL is ours; DATABASE_URL is the name Hostinger's "Add to app" button uses
const name = process.env.DB_CONNECTION_URL ? 'DB_CONNECTION_URL' : 'DATABASE_URL';

function readConfig() {
  const value = process.env[name];
  // Never print the value: it contains the password
  if (!value || !URL.canParse(value)) {
    throw new Error(`${name} is missing or not valid. Use mysql://user:password@host:3306/database`);
  }
  const url = new URL(value);
  const decode = (s) => {
    try { return decodeURIComponent(s); } catch { return s; }
  };
  const dialect = url.protocol.replace(':', '').replace('postgresql', 'postgres');
  if (!Object.hasOwn(DIALECTS, dialect)) throw new Error(`Unknown database type "${dialect}"`);
  return {
    dialect,
    host: url.hostname,
    port: Number(url.port || DIALECTS[dialect].port),
    user: decode(url.username),
    password: decode(url.password),
    database: decode(url.pathname.slice(1)),
  };
}

const config = readConfig();
let store = null;
let lastError = null;

export const getStore = () => store;
export const storeStatus = () => ({ connected: Boolean(store), error: store ? null : lastError });

// Keeps trying, so the app recovers by itself when the database comes back
export async function initStore(retryMs = 5000) {
  while (!store) {
    try {
      store = await createSqlStore(config);
      console.log(`[db] Connected to ${config.dialect}, database "${config.database}"`);
    } catch (err) {
      lastError = err.original?.code || err.message;
      console.error(`[db] Cannot connect (${lastError}). Retrying in ${retryMs / 1000}s...`);
      await new Promise((r) => setTimeout(r, retryMs));
    }
  }
}
