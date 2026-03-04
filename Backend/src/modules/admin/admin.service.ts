import { User as UserModel, Poster as PosterModel, AIRequest } from '../../database/models';
import { User, UserStatus } from '../../types';
import sequelize from '../../database/db';
import { Op } from 'sequelize';

export class AdminService {
    static async getAllUsers(page: number = 1, limit: number = 10) {
        const offset = (page - 1) * limit;
        const { rows, count } = await UserModel.findAndCountAll({
            limit,
            offset,
            order: [['createdAt', 'DESC']],
            attributes: {
                include: [
                    [sequelize.literal('(SELECT COUNT(*) FROM "Posters" WHERE "Posters"."userId" = "User"."id")'), 'posterCount']
                ],
                exclude: ['password']
            }
        });

        return {
            data: rows.map(r => r.toJSON() as User & { posterCount: number }),
            total: count,
            page,
            limit,
            totalPages: Math.ceil(count / limit)
        };
    }

    static async updateUserStatus(id: string, status: UserStatus): Promise<User> {
        const user = await UserModel.findByPk(id);
        if (!user) {
            throw new Error('User not found');
        }
        await user.update({ status });
        return user.toJSON() as User;
    }

    static async getSystemStats() {
        const totalUsers = await UserModel.count();
        const totalPosters = await PosterModel.count();
        const aiRequests = await AIRequest.findAll({
            attributes: [
                [sequelize.fn('COUNT', sequelize.col('id')), 'total'],
                [sequelize.literal('COUNT(CASE WHEN "status" = \'success\' THEN 1 END)'), 'success'],
                [sequelize.fn('AVG', sequelize.col('processingTimeMs')), 'avgTime']
            ]
        });

        const stats = aiRequests[0].get() as any;

        const activeUsers = await UserModel.count({ where: { status: 'active' } });
        const postersToday = await PosterModel.count({
            where: {
                createdAt: {
                    [Op.gte]: new Date(new Date().setHours(0, 0, 0, 0))
                }
            }
        });

        return {
            totalUsers,
            activeUsers,
            totalPosters,
            postersToday,
            aiStats: {
                totalRequests: parseInt(stats.total) || 0,
                successRate: stats.total > 0 ? (stats.success / stats.total) : 0,
                errorRate: stats.total > 0 ? ((stats.total - stats.success) / stats.total) : 0,
                avgProcessingTime: parseFloat(stats.avgTime) || 0,
                avgLatencyMs: parseFloat(stats.avgTime) || 0
            }
        };
    }

    static async listAIRequests(page: number = 1, limit: number = 10) {
        const offset = (page - 1) * limit;
        const { rows, count } = await AIRequest.findAndCountAll({
            limit,
            offset,
            order: [['createdAt', 'DESC']]
        });
        return {
            data: rows.map(r => r.toJSON()),
            total: count,
            page,
            limit,
            totalPages: Math.ceil(count / limit)
        };
    }

    // AI Config can be stored in a file or DB. For MVP, we'll keep it simple/mocked or use a settings table if needed.
    // Let's assume there's a way to read/write the prompt template.
    static async getAIConfig() {
        // Mocking for now, could be dynamic
        return {
            promptTemplate: "You are a professional poster designer. Generate a structured layout for a marketing poster...",
            parameters: {
                model: "gpt-4-turbo-preview",
                temperature: 0.7,
                max_tokens: 2000
            }
        };
    }

    static async updateAIConfig(config: any) {
        // Save to file or DB
        return config;
    }
}
