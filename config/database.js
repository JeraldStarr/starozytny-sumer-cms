const path = require('node:path');
module.exports = ({ env }) => {
 const client = env('DATABASE_CLIENT', 'sqlite');
 return { connection: { client, connection: client === 'sqlite'
 ? { filename: path.join(__dirname, '..', env('DATABASE_FILENAME', '.tmp/data.db')) }
 : { host: env('DATABASE_HOST', '127.0.0.1'), port: env.int('DATABASE_PORT', 5432), database: env('DATABASE_NAME'), user: env('DATABASE_USERNAME'), password: env('DATABASE_PASSWORD'), ssl: env.bool('DATABASE_SSL', false) }, useNullAsDefault: client === 'sqlite' } };
};
