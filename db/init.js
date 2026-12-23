const fs = require('fs');
const path = require('path');
const pool = require('../db');

const sqlFiles = [
    'schema.sql',
    'oauth-migration.sql',
    'product-seed.sql',
    'cart-migration.sql',
    'orders-id-migration.sql',
    'reviews-migration.sql'
];

const shouldInitializeDatabase = process.env.RUN_DB_INIT === 'true'
    || process.env.NODE_ENV === 'production';

const databaseHasUsersTable = async (client) => {
    const result = await client.query(`
        SELECT EXISTS (
            SELECT 1
            FROM information_schema.tables
            WHERE table_schema = 'public' AND table_name = 'users'
        ) AS exists
    `);
    return result.rows[0].exists;
};

const applySqlFile = async (client, fileName) => {
    const sourcePath = path.join(__dirname, fileName);
    const bundlePath = path.join(__dirname, 'db', fileName);
    const filePath = fs.existsSync(sourcePath) ? sourcePath : bundlePath;
    await client.query(fs.readFileSync(filePath, 'utf8'));
    console.log(`Applied ${fileName}`);
};

const initializeDatabase = async ({ closePool = false } = {}) => {
    if (!shouldInitializeDatabase) {
        console.log('Database initialization is disabled.');
        if (closePool) await pool.end();
        return;
    }

    const client = await pool.connect();
    let transactionStarted = false;
    let lockAcquired = false;

    try {
        await client.query('SELECT pg_advisory_lock(274839)');
        lockAcquired = true;

        if (await databaseHasUsersTable(client)) {
            await applySqlFile(client, 'oauth-migration.sql');
            await applySqlFile(client, 'customers-id-migration.sql');
            await applySqlFile(client, 'product-id-migration.sql');
            await applySqlFile(client, 'product-seed.sql');
            await applySqlFile(client, 'reviews-migration.sql');
            console.log('Database schema already initialized; migrations checked.');
            return;
        }

        await client.query('BEGIN');
        transactionStarted = true;
        for (const fileName of sqlFiles) {
            await applySqlFile(client, fileName);
        }
        await client.query('COMMIT');
        transactionStarted = false;
        console.log('Database schema initialized.');
    } catch (error) {
        if (transactionStarted) await client.query('ROLLBACK');
        throw error;
    } finally {
        if (lockAcquired) await client.query('SELECT pg_advisory_unlock(274839)');
        client.release();
        if (closePool) await pool.end();
    }
};

if (require.main === module) {
    initializeDatabase({ closePool: true }).catch((error) => {
        console.error('Database initialization failed:', error.message);
        process.exitCode = 1;
    });
}

module.exports = { initializeDatabase };