import * as sequelize from 'sequelize';
import { up } from '../src/db/migrations/20261221000000-create-bond-tables.js';
import { TEST_DATABASE_URL } from './database.js';

const createDatabaseIfMissing = async (url: URL) => {
  const name = url.pathname.slice(1);
  const admin = new sequelize.Sequelize(
    Object.assign(new URL(url), { pathname: '/postgres' }).href,
    { logging: false },
  );
  try {
    const [rows] = await admin.query(
      'SELECT 1 FROM pg_database WHERE datname = :name',
      { replacements: { name } },
    );
    if (rows.length === 0) await admin.query(`CREATE DATABASE "${name}"`);
  } finally {
    await admin.close();
  }
};

export default async () => {
  await createDatabaseIfMissing(new URL(TEST_DATABASE_URL));

  const db = new sequelize.Sequelize(TEST_DATABASE_URL, { logging: false });
  try {
    await db.query('DROP TABLE IF EXISTS coupons, bonds');
    await up(db.getQueryInterface(), sequelize);
  } finally {
    await db.close();
  }
};
