import { Request, Response, NextFunction } from 'express';
import { AuthService } from './auth.service';

export class AuthController {
    static async register(req: Request, res: Response, next: NextFunction) {
        try {
            const result = await AuthService.register(req.body);
            return res.status(201).json(result);
        } catch (err: any) {
            return res.status(400).json({
                error: {
                    message: err.message,
                    code: 'REGISTRATION_FAILED'
                }
            });
        }
    }

    static async login(req: Request, res: Response, next: NextFunction) {
        try {
            const { email, password } = req.body;
            const result = await AuthService.login(email, password);
            return res.status(200).json(result);
        } catch (err: any) {
            return res.status(401).json({
                error: {
                    message: err.message,
                    code: 'LOGIN_FAILED'
                }
            });
        }
    }

    static async me(req: any, res: Response, next: NextFunction) {
        try {
            const userId = req.user?.userId;
            if (!userId) {
                return res.status(401).json({ error: { message: 'Unauthorized', code: 'UNAUTHORIZED' } });
            }
            const user = await AuthService.getUserById(userId);
            if (!user) {
                return res.status(404).json({ error: { message: 'User not found', code: 'NOT_FOUND' } });
            }
            return res.status(200).json({ user });
        } catch (err: any) {
            next(err);
        }
    }

    static async logout(req: Request, res: Response, next: NextFunction) {
        return res.status(200).json({ message: 'Logged out successfully' });
    }

    static async updateProfile(req: any, res: Response, next: NextFunction) {
        try {
            const userId = req.user.id;
            const user = await AuthService.updateProfile(userId, req.body);
            return res.status(200).json({ user });
        } catch (err: any) {
            return res.status(400).json({
                error: {
                    message: err.message,
                    code: 'UPDATE_FAILED'
                }
            });
        }
    }
}
