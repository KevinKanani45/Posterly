import { Sequelize } from 'sequelize';
import * as dotenv from 'dotenv';
import * as path from 'path';

dotenv.config({ path: path.resolve(__dirname, './.env') });

async function findRealDb() {
    const primarySequelize = new Sequelize(
        'postgres', // Connect to default postgres DB to list others
        process.env.DB_USER || 'postgres',
        process.env.DB_PASSWORD || 'Sarvadhi@2025',
        {
            host: process.env.DB_HOST || '127.0.0.1',
            port: Number(process.env.DB_PORT) || 5432,
            dialect: 'postgres',
            logging: false
        }
    );

    try {
        await primarySequelize.authenticate();
        const [dbs] = await primarySequelize.query("SELECT datname FROM pg_database WHERE datistemplate = false;");

        console.log('--- Searching all databases for Users table ---');

        for (const db of (dbs as any[])) {
            const dbName = db.datname;
            const seq = new Sequelize(
                dbName,
                process.env.DB_USER || 'postgres',
                process.env.DB_PASSWORD || 'Sarvadhi@2025',
                {
                    host: process.env.DB_HOST || '127.0.0.1',
                    port: Number(process.env.DB_PORT) || 5432,
                    dialect: 'postgres',
                    logging: false
                }
            );

            try {
                await seq.authenticate();
                const [result] = await seq.query('SELECT count(*) FROM "Users";').catch(() => [[]]);
                if (result.length > 0) {
                    const count = (result[0] as any).count;
                    console.log(`- Database [${dbName}] has "Users" table with ${count} records.`);
                }
            } catch (e) {
                // Skip dbs we can't connect to or that don't have the table
            } finally {
                await seq.close();
            }
        }

        console.log('---------------------------------------------');
        process.exit(0);
    } catch (err) {
        console.error('Error finding real DB:', err);
        process.exit(1);
    }
}

findRealDb();
