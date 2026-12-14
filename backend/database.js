
const { Pool } = require('pg');

const pool = new Pool({
    user: 'avnadmin',
    password: process.env.DB_PASSWORD,
    host: 'pg-1fec9cbe-soycecytem-eda1.c.aivencloud.com',
    port: 16318,
    database: 'defaultdb',
    ssl: {
        rejectUnauthorized: true,
        ca: process.env.DB_CA_CERT
    }
});

module.exports = pool;
