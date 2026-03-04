import { Request, Response, NextFunction } from 'express';
import { AuthService } from '../modules/auth/auth.service';

export interface AuthRequest extends Request {
    user?: {
        userId: string;
        role: 'user' | 'admin';
    };
}

export const authenticate = (req: AuthRequest, res: Response, next: NextFunction) => {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({
            error: {
                message: 'Authentication required',
                code: 'UNAUTHORIZED'
            }
        });
    }

    const token = authHeader.split(' ')[1];
    try {
        const decoded = AuthService.verifyToken(token);
        req.user = decoded;
        next();
    } catch (err) {
        return res.status(401).json({
            error: {
                message: 'Invalid or expired token',
                code: 'UNAUTHORIZED'
            }
        });
    }
};

export const requireRole = (role: 'user' | 'admin') => {
    return (req: AuthRequest, res: Response, next: NextFunction) => {
        if (!req.user || req.user.role !== role && req.user.role !== 'admin') {
            return res.status(403).json({
                error: {
                    message: 'Insufficient permissions',
                    code: 'FORBIDDEN'
                }
            });
        }
        next();
    };
};

export const requireAdmin = (req: AuthRequest, res: Response, next: NextFunction) => {
    if (!req.user || req.user.role !== 'admin') {
        return res.status(403).json({
            error: {
                message: 'Admin access required',
                code: 'FORBIDDEN'
            }
        });
    }
    next();
};
