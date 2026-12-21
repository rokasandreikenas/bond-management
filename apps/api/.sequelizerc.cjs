const { existsSync } = require('node:fs');

if (existsSync('.env')) process.loadEnvFile();

module.exports = {
  url:
    process.env.DATABASE_URL ?? 'postgres://bonds:bonds@localhost:5440/bonds',
  'migrations-path': 'dist/db/migrations',
  'seeders-path': 'dist/db/seeders',
};
