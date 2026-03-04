import { Sequelize, DataTypes } from 'sequelize';
import * as dotenv from 'dotenv';
import * as path from 'path';

dotenv.config({ path: path.resolve(__dirname, './.env') });

async function checkDevDb() {
    const sequelize = new Sequelize(
        'posterly_dev',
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
        await sequelize.authenticate();
        console.log('--- Checking posterly_dev ---');
        const [users] = await sequelize.query('SELECT email FROM "Users";');
        console.log('Users in posterly_dev:', users.length);
        (users as any[]).forEach(u => console.log(`- ${u.email}`));
        process.exit(0);
    } catch (err) {
        console.error('Error checking posterly_dev:', err);
        process.exit(1);
    }
}

checkDevDb();
