import sequelize from './src/database/db';

async function listDbs() {
    try {
        await sequelize.authenticate();
        const [results] = await sequelize.query("SELECT datname FROM pg_database WHERE datistemplate = false;");
        console.log('--- All Databases on Server ---');
        (results as any[]).forEach(r => console.log(`- ${r.datname}`));
        console.log('-------------------------------');
        process.exit(0);
    } catch (err) {
        console.error('Error listing databases:', err);
        process.exit(1);
    }
}

listDbs();
