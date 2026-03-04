import { Sequelize } from 'sequelize';
import * as dotenv from 'dotenv';
import * as path from 'path';
import * as fs from 'fs';

dotenv.config({ path: path.resolve(__dirname, './.env') });

async function checkData() {
    const seq = new Sequelize(
        process.env.DB_NAME || 'Posterly_db',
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
        let log = 'Connected to DB\n--- Users ---\n';

        const [users] = await seq.query('SELECT * FROM "Users" LIMIT 5;');
        log += JSON.stringify(users, null, 2) + '\n';

        const [posters] = await seq.query('SELECT * FROM "Posters" LIMIT 5;').catch(() => [[]]);
        log += '--- Posters ---\n' + JSON.stringify(posters, null, 2) + '\n';

        fs.writeFileSync('data_dump.txt', log, 'utf-8');
        process.exit(0);
    } catch (err: any) {
        fs.writeFileSync('data_dump.txt', 'Error: ' + err.message, 'utf-8');
        process.exit(1);
    }
}

checkData();
