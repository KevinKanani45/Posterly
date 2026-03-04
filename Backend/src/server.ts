import * as dotenv from 'dotenv';
dotenv.config();

import app from './app';
import sequelize from './database/db';
import { StorageService } from './common/storage.service';

const PORT = process.env.PORT || 3000;

async function startServer() {
    try {
        // Test DB connection
        await sequelize.authenticate();
        console.log('Database connection has been established successfully.');

        // Initialize Storage
        await StorageService.init();
        console.log('Storage service initialized.');

        app.listen(Number(PORT), '0.0.0.0', () => {
            console.log(`Server is running on http://0.0.0.0:${PORT}`);
        });
    } catch (error) {
        console.error('Unable to connect to the database:', error);
        process.exit(1);
    }
}

startServer();
