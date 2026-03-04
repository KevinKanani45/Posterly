import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import path from 'path';
import routes from './routes';
import { errorHandler } from './middleware/error.middleware';

const app = express();

// Security and Logging
app.use(helmet({
    crossOriginResourcePolicy: false, // For local image serving
}));
app.use(cors());
app.use(morgan('dev'));

// Payload Parsing
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve Static Files
app.use('/uploads', express.static(path.resolve('uploads')));

// Routes
app.use('/api', routes);

// Error Handling
app.use(errorHandler);

export default app;
