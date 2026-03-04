import { Sequelize } from 'sequelize';
import * as dotenv from 'dotenv';
import * as path from 'path';

dotenv.config({ path: path.resolve(__dirname, './.env') });

async function exhaustiveSearch() {
    const config = {
        host: process.env.DB_HOST || '127.0.0.1',
        port: Number(process.env.DB_PORT) || 5432,
        user: process.env.DB_USER || 'postgres',
        password: process.env.DB_PASSWORD || 'Sarvadhi@2025',
    };

    const primarySeq = new Sequelize('postgres', config.user, config.password, {
        host: config.host,
        port: config.port,
        dialect: 'postgres',
        logging: false
    });

    try {
        await primarySeq.authenticate();
        const [dbs] = await primarySeq.query("SELECT datname FROM pg_database WHERE datistemplate = false;");

        console.log('--- Exhaustive Database Search ---');

        for (const db of (dbs as any[])) {
            const dbName = db.datname;
            console.log(`Checking Database: [${dbName}]`);

            const seq = new Sequelize(dbName, config.user, config.password, {
                host: config.host,
                port: config.port,
                dialect: 'postgres',
                logging: false
            });

            try {
                await seq.authenticate();
                // Find all tables named 'Users' in all schemas
                const [tables] = await seq.query(`
                    SELECT table_schema, table_name 
                    FROM information_schema.tables 
                    WHERE table_name ILIKE 'Users' 
                    AND table_schema NOT IN ('information_schema', 'pg_catalog');
                `);

                for (const t of (tables as any[])) {
                    const fullName = `"${t.table_schema}"."${t.table_name}"`;
                    try {
                        const [countResult] = await seq.query(`SELECT count(*) as count FROM ${fullName}`);
                        const count = (countResult[0] as any).count;
                        console.log(`  -> Table ${fullName} has ${count} records.`);

                        if (count > 0) {
                            const [sample] = await seq.query(`SELECT email FROM ${fullName} LIMIT 5`);
                            (sample as any[]).forEach(s => console.log(`     - Sample: ${s.email}`));
                        }
                    } catch (e) {
                        console.log(`  -> Error reading ${fullName}`);
                    }
                }
            } catch (e) {
                console.log(`  -> Could not connect to ${dbName}`);
            } finally {
                await seq.close();
            }
        }

        console.log('--- Search Complete ---');
        process.exit(0);
    } catch (err) {
        console.error('Core error:', err);
        process.exit(1);
    }
}

exhaustiveSearch();
