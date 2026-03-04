import User from './src/database/models/User';
import sequelize from './src/database/db';

async function checkUsers() {
    try {
        await sequelize.authenticate();
        console.log('Database connected.');
        const users = await User.findAll();
        console.log('Total users:', users.length);
        users.forEach(u => console.log(`- ${u.email} (${u.role})`));
        process.exit(0);
    } catch (err) {
        console.error('Error checking users:', err);
        process.exit(1);
    }
}

checkUsers();
