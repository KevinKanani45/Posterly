import { Request, Response, NextFunction } from 'express';
import { TemplateService } from './template.service';

export class TemplateController {
    static async list(req: Request, res: Response, next: NextFunction) {
        try {
            console.log("TemplateController.list (Admin) called");
            const templates = await TemplateService.getActiveTemplates();
            console.log(`Found ${templates.length} templates for menu`);

            // Standardizing for consistency with other admin list responses
            return res.status(200).json({
                data: templates,
                total: templates.length,
                page: 1,
                limit: templates.length || 10,
                totalPages: 1
            });
        } catch (err: any) {
            console.error("TemplateController.list error:", err);
            next(err);
        }
    }

    static async getById(req: Request, res: Response, next: NextFunction) {
        try {
            const id = req.params.id as string;
            const template = await TemplateService.getTemplateById(id);
            return res.status(200).json({ template });
        } catch (err: any) {
            return res.status(404).json({
                error: {
                    message: err.message,
                    code: 'NOT_FOUND'
                }
            });
        }
    }

    static async create(req: Request, res: Response, next: NextFunction) {
        try {
            const template = await TemplateService.createTemplate(req.body);
            return res.status(201).json({ template });
        } catch (err: any) {
            next(err);
        }
    }

    static async update(req: Request, res: Response, next: NextFunction) {
        try {
            const id = req.params.id as string;
            const template = await TemplateService.updateTemplate(id, req.body);
            return res.status(200).json({ template });
        } catch (err: any) {
            next(err);
        }
    }

    static async delete(req: Request, res: Response, next: NextFunction) {
        try {
            const id = req.params.id as string;
            await TemplateService.deleteTemplate(id);
            return res.status(204).send();
        } catch (err: any) {
            next(err);
        }
    }
}
