import { Request, Response, NextFunction } from 'express';
import { AdminService } from './admin.service';

export class AdminController {
    static async listUsers(req: Request, res: Response, next: NextFunction) {
        try {
            const page = parseInt(req.query.page as string) || 1;
            const limit = parseInt(req.query.limit as string) || 10;
            const result = await AdminService.getAllUsers(page, limit);
            return res.status(200).json(result);
        } catch (err: any) {
            next(err);
        }
    }

    static async updateUserStatus(req: Request, res: Response, next: NextFunction) {
        try {
            const id = req.params.id as string;
            const { status } = req.body;
            const user = await AdminService.updateUserStatus(id, status);
            return res.status(200).json({ user });
        } catch (err: any) {
            next(err);
        }
    }

    static async getStats(req: Request, res: Response, next: NextFunction) {
        try {
            const stats = await AdminService.getSystemStats();
            return res.status(200).json(stats);
        } catch (err: any) {
            next(err);
        }
    }

    static async getAIConfig(req: Request, res: Response, next: NextFunction) {
        try {
            const config = await AdminService.getAIConfig();
            return res.status(200).json(config);
        } catch (err: any) {
            next(err);
        }
    }

    static async updateAIConfig(req: Request, res: Response, next: NextFunction) {
        try {
            const config = await AdminService.updateAIConfig(req.body);
            return res.status(200).json(config);
        } catch (err: any) {
            next(err);
        }
    }

    static async listAIRequests(req: Request, res: Response, next: NextFunction) {
        try {
            const page = parseInt(req.query.page as string) || 1;
            const limit = parseInt(req.query.limit as string) || 10;
            const result = await AdminService.listAIRequests(page, limit);
            return res.status(200).json(result);
        } catch (err: any) {
            next(err);
        }
    }
}
