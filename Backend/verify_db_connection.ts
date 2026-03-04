import User from './src/database/models/User';
import sequelize from './src/database/db';

async function verifyDb() {
    try {
        await sequelize.authenticate();
        const dbName = (sequelize.config as any).database;
        const dbHost = (sequelize.config as any).host;
        console.log('--- Database Connection Info ---');
        console.log('Connected to Database:', dbName);
        console.log('Host:', dbHost);
        console.log('Port:', (sequelize.config as any).port);
        console.log('-------------------------------');

        const users = await User.findAll();
        console.log('Total users found in this DB:', users.length);
        console.log('List of emails:');
        users.forEach(u => console.log(`- ${u.email}`));

        process.exit(0);
    } catch (err) {
        console.error('Error verifying DB:', err);
        process.exit(1);
    }
}

verifyDb();
