import sequelize from './src/database/db';

async function listTablesWithCounts() {
    try {
        await sequelize.authenticate();
        const [tables] = await sequelize.query(`
            SELECT table_schema, table_name 
            FROM information_schema.tables 
            WHERE table_schema NOT IN ('information_schema', 'pg_catalog')
            AND table_type = 'BASE TABLE';
        `);

        console.log('--- Tables and Row Counts ---');
        for (const t of (tables as any[])) {
            const fullName = `"${t.table_schema}"."${t.table_name}"`;
            const [countResult] = await sequelize.query(`SELECT count(*) as count FROM ${fullName}`);
            console.log(`- ${fullName}: ${(countResult[0] as any).count} rows`);
        }
        console.log('-----------------------------');
        process.exit(0);
    } catch (err) {
        console.error('Error:', err);
        process.exit(1);
    }
}

listTablesWithCounts();
