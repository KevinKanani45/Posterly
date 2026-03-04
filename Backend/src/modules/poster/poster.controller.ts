import { Request, Response, NextFunction } from 'express';
import { AIEngineService } from './ai-engine.service';
import { LayoutEngineService } from './layout-engine.service';
import { ExportEngineService } from './export-engine.service';
import { PosterManagementService } from './poster.service';
import { AuthRequest } from '../../middleware/auth.middleware';
import crypto from 'crypto';

export class PosterController {
    static async create(req: AuthRequest, res: Response, next: NextFunction) {
        try {
            const userId = req.user!.userId;
            const { businessName, offerTitle, description, cta, brandColor, templateId, prompt } = req.body;

            // 1. Generate Layout with AI
            const layoutJson = await AIEngineService.generatePosterLayout({
                businessName,
                offerTitle,
                description,
                cta,
                brandColor,
                templateId,
                prompt
            }, userId);

            // 2. Render initial poster
            const buffer = await LayoutEngineService.renderPoster(layoutJson);

            // 3. Upload and get URLs
            const posterId = crypto.randomUUID();
            const { thumbnailUrl, fileUrl } = await ExportEngineService.uploadAndGetUrls(buffer, userId, posterId);

            // 4. Save to DB
            const posterData: any = {
                id: posterId,
                userId,
                title: prompt ? `AI: ${prompt.substring(0, 30)}...` : `${businessName} Poster`,
                businessName,
                offerTitle,
                description,
                cta,
                brandColor,
                templateId: (templateId && templateId.length === 36) ? templateId : null,
                layoutJson,
                thumbnailUrl,
                fileUrl,
                status: 'completed'
            };

            const poster = await PosterManagementService.createPoster(posterData);


            return res.status(201).json({ poster });
        } catch (err: any) {
            console.error('SERVER_CREATION_ERROR:', err);
            return res.status(400).json({
                error: {
                    message: err.message,
                    code: 'CREATION_FAILED'
                }
            });
        }
    }

    static async list(req: AuthRequest, res: Response, next: NextFunction) {
        try {
            const userId = req.user!.userId;
            const page = parseInt(req.query.page as string) || 1;
            const limit = parseInt(req.query.limit as string) || 10;
            const result = await PosterManagementService.getUserPosters(userId, page, limit);
            return res.status(200).json(result);
        } catch (err: any) {
            next(err);
        }
    }

    static async getById(req: AuthRequest, res: Response, next: NextFunction) {
        try {
            const id = req.params.id as string;
            const userId = req.user!.userId;
            const poster = await PosterManagementService.getPosterById(id, userId);
            return res.status(200).json({ poster });
        } catch (err: any) {
            return res.status(404).json({
                error: {
                    message: err.message,
                    code: 'NOT_FOUND'
                }
            });
        }
    }

    static async update(req: AuthRequest, res: Response, next: NextFunction) {
        try {
            const id = req.params.id as string;
            const userId = req.user!.userId;

            // Re-render if layout changed
            if (req.body.layoutJson) {
                const buffer = await LayoutEngineService.renderPoster(req.body.layoutJson);
                const { thumbnailUrl, fileUrl } = await ExportEngineService.uploadAndGetUrls(buffer, userId, id);
                req.body.thumbnailUrl = thumbnailUrl;
                req.body.fileUrl = fileUrl;
            }

            const poster = await PosterManagementService.updatePoster(id, userId, req.body);
            return res.status(200).json({ poster });
        } catch (err: any) {
            next(err);
        }
    }

    static async delete(req: AuthRequest, res: Response, next: NextFunction) {
        try {
            const id = req.params.id as string;
            const userId = req.user!.userId;
            await PosterManagementService.deletePoster(id, userId);
            return res.status(204).send();
        } catch (err: any) {
            next(err);
        }
    }

    static async duplicate(req: AuthRequest, res: Response, next: NextFunction) {
        try {
            const id = req.params.id as string;
            const userId = req.user!.userId;
            const original = await PosterManagementService.getPosterById(id, userId);

            const poster = await PosterManagementService.createPoster({
                ...original,
                id: crypto.randomUUID(),
                title: `${original.title} (Copy)`,
                createdAt: new Date(),
                updatedAt: new Date()
            } as any);

            return res.status(201).json({ poster });
        } catch (err: any) {
            next(err);
        }
    }

    static async regenerate(req: AuthRequest, res: Response, next: NextFunction) {
        try {
            const id = req.params.id as string;
            const userId = req.user!.userId;
            const original = await PosterManagementService.getPosterById(id, userId);

            const layoutJson = await AIEngineService.generatePosterLayout({
                businessName: original.businessName,
                offerTitle: original.offerTitle,
                description: original.description,
                cta: original.cta,
                brandColor: original.brandColor
            }, userId);

            const buffer = await LayoutEngineService.renderPoster(layoutJson);
            const { thumbnailUrl, fileUrl } = await ExportEngineService.uploadAndGetUrls(buffer, userId, id);

            const poster = await PosterManagementService.updatePoster(id, userId, {
                layoutJson,
                thumbnailUrl,
                fileUrl
            });

            return res.status(200).json({ poster });
        } catch (err: any) {
            next(err);
        }
    }

    static async export(req: AuthRequest, res: Response, next: NextFunction) {
        try {
            const id = req.params.id as string;
            const userId = req.user!.userId;
            const format = (req.body.format || 'png').toLowerCase();
            const poster = await PosterManagementService.getPosterById(id, userId);

            const rawBuffer = await LayoutEngineService.renderPoster(poster.layoutJson);
            let buffer: Buffer;

            if (format === 'jpg' || format === 'jpeg') {
                buffer = await ExportEngineService.exportToJPG(rawBuffer);
                res.setHeader('Content-Type', 'image/jpeg');
            } else {
                buffer = await ExportEngineService.exportToPNG(rawBuffer);
                res.setHeader('Content-Type', 'image/png');
            }

            return res.send(buffer);
        } catch (err: any) {
            next(err);
        }
    }
}
