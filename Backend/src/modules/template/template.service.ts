import { Template as TemplateModel } from '../../database/models';
import { Template } from '../../types';

export class TemplateService {
    static async getActiveTemplates(): Promise<Template[]> {
        const templates = await TemplateModel.findAll({ where: { isActive: true } });
        return templates.map(t => t.toJSON() as Template);
    }

    static async getAllTemplates(): Promise<Template[]> {
        const templates = await TemplateModel.findAll();
        return templates.map(t => t.toJSON() as Template);
    }

    static async getTemplateById(id: string): Promise<Template> {
        const template = await TemplateModel.findByPk(id);
        if (!template) {
            throw new Error('Template not found');
        }
        return template.toJSON() as Template;
    }

    static async createTemplate(templateData: Partial<Template>): Promise<Template> {
        const template = await TemplateModel.create(templateData as any);
        return template.toJSON() as Template;
    }

    static async updateTemplate(id: string, updates: Partial<Template>): Promise<Template> {
        const template = await TemplateModel.findByPk(id);
        if (!template) {
            throw new Error('Template not found');
        }
        await template.update(updates);
        return template.toJSON() as Template;
    }

    static async deleteTemplate(id: string): Promise<void> {
        const template = await TemplateModel.findByPk(id);
        if (!template) {
            throw new Error('Template not found');
        }
        // Actually delete if no posters use it, or soft delete
        await template.destroy();
    }
}
