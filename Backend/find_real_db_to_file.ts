import { Sequelize } from 'sequelize';
import * as dotenv from 'dotenv';
import * as path from 'path';
import * as fs from 'fs';

dotenv.config({ path: path.resolve(__dirname, './.env') });

async function findRealDb() {
    let output = '';
    const primarySequelize = new Sequelize(
        'postgres',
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

        output += '--- Searching all databases for Users table ---\n';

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
                if (result && result.length > 0 && result[0] && (result[0] as any).count !== undefined) {
                    const count = (result[0] as any).count;
                    output += `- Database [${dbName}] has "Users" table with ${count} records.\n`;
                } else {
                    output += `- Database [${dbName}] does not have "Users" table.\n`;
                }
            } catch (e) {
                output += `- Database [${dbName}] could not be accessed.\n`;
            } finally {
                await seq.close();
            }
        }

        output += '---------------------------------------------\n';
        fs.writeFileSync('db_results.txt', output);
        console.log('Done.');
        process.exit(0);
    } catch (err) {
        fs.writeFileSync('db_results.txt', 'Error: ' + err);
        process.exit(1);
    }
}

findRealDb();
