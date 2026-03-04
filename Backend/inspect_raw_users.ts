import sequelize from './src/database/db';

async function inspectUsers() {
    try {
        await sequelize.authenticate();
        const [results] = await sequelize.query('SELECT * FROM "Users";');
        console.log('--- Raw Users Table Content ---');
        console.log('Count:', results.length);
        (results as any[]).forEach(u => {
            console.log(`ID: ${u.id}, Email: ${u.email}, Name: ${u.name}`);
        });
        console.log('-------------------------------');
        process.exit(0);
    } catch (err) {
        console.error('Error inspecting users:', err);
        process.exit(1);
    }
}

inspectUsers();
