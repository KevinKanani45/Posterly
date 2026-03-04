import { Poster as PosterModel, PosterVersion } from '../../database/models';
import { Poster, LayoutJSON, PosterStatus } from '../../types';
import { StorageService } from '../../common/storage.service';

export class PosterManagementService {
    static async getUserPosters(userId: string, page: number = 1, limit: number = 10) {
        const offset = (page - 1) * limit;
        const { rows, count } = await PosterModel.findAndCountAll({
            where: { userId },
            limit,
            offset,
            order: [['createdAt', 'DESC']]
        });

        return {
            data: rows.map(r => r.toJSON() as Poster),
            total: count,
            page,
            limit,
            totalPages: Math.ceil(count / limit)
        };
    }

    static async getPosterById(id: string, userId: string): Promise<Poster> {
        const poster = await PosterModel.findOne({ where: { id, userId } });
        if (!poster) {
            throw new Error('Poster not found');
        }
        return poster.toJSON() as Poster;
    }

    static async createPoster(data: Omit<Poster, 'id' | 'createdAt' | 'updatedAt'>): Promise<Poster> {
        const poster = await PosterModel.create(data as any);
        return poster.toJSON() as Poster;
    }

    static async updatePoster(id: string, userId: string, updates: Partial<Poster>): Promise<Poster> {
        const poster = await PosterModel.findOne({ where: { id, userId } });
        if (!poster) {
            throw new Error('Poster not found');
        }

        // If layout is updated, create a new version
        if (updates.layoutJson) {
            const lastVersion = await PosterVersion.max('versionNumber', { where: { posterId: id } }) as number || 0;
            await PosterVersion.create({
                posterId: id,
                versionNumber: lastVersion + 1,
                layoutJson: poster.layoutJson,
                changesDescription: 'Manual edit',
            } as any);
        }

        await poster.update(updates);
        return poster.toJSON() as Poster;
    }

    static async deletePoster(id: string, userId: string): Promise<void> {
        const poster = await PosterModel.findOne({ where: { id, userId } });
        if (!poster) {
            throw new Error('Poster not found');
        }

        // Delete associated images
        if (poster.fileUrl) await StorageService.deleteImage(poster.fileUrl);
        if (poster.thumbnailUrl) await StorageService.deleteImage(poster.thumbnailUrl);

        await poster.destroy();
    }
}
