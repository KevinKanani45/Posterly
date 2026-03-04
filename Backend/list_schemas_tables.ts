import sequelize from './src/database/db';

async function listSchemas() {
    try {
        await sequelize.authenticate();
        const [schemas] = await sequelize.query("SELECT schema_name FROM information_schema.schemata;");
        console.log('--- Schemas in Posterly_db ---');
        (schemas as any[]).forEach(s => console.log(`- ${s.schema_name}`));

        const [tables] = await sequelize.query("SELECT table_schema, table_name FROM information_schema.tables WHERE table_type = 'BASE TABLE' AND table_schema NOT IN ('information_schema', 'pg_catalog');");
        console.log('--- Tables in Posterly_db ---');
        (tables as any[]).forEach(t => console.log(`- ${t.table_schema}.${t.table_name}`));

        process.exit(0);
    } catch (err) {
        console.error('Error listing schemas/tables:', err);
        process.exit(1);
    }
}

listSchemas();
