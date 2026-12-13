require('dotenv').config();

const password = process.env.PGPASSWORD;

module.exports = {
  databaseUrl: {
    host: process.env.PGHOST,
    port: process.env.PGPORT ? Number(process.env.PGPORT) : undefined,
    user: process.env.PGUSER,
    password: password === '' || password === undefined ? undefined : password,
    database: process.env.PGDATABASE,
  },
  dir: 'migrations',
  migrationsTable: 'pgmigrations',
  migrationFileLanguage: 'js',
  decamelize: false,
  verbose: true,
};
