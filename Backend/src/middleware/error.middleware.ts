import { Request, Response, NextFunction } from 'express';

export const errorHandler = (err: any, req: Request, res: Response, next: NextFunction) => {
    console.error(`[Error] ${err.stack || err.message}`);

    const status = err.status || 500;
    const message = status === 500 ? 'Internal server error' : err.message;
    const code = err.code || 'SERVER_ERROR';

    return res.status(status).json({
        error: {
            message,
            code,
            details: err.details || undefined
        }
    });
};
