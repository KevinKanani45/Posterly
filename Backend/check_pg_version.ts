import sequelize from './src/database/db';

async function checkVersion() {
    try {
        await sequelize.authenticate();
        const [results] = await sequelize.query("SELECT version();");
        console.log('--- PostgreSQL Version ---');
        console.log(results[0]);
        console.log('--------------------------');
        process.exit(0);
    } catch (err) {
        console.error('Error:', err);
        process.exit(1);
    }
}

checkVersion();
