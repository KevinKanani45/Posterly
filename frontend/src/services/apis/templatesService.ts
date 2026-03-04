import apiClient from '../apiClient';
import type { Template, PaginatedResponse } from '../../types';

export const templatesService = {
    getTemplates: async (): Promise<PaginatedResponse<Template>> => {
        const response = await apiClient.get<PaginatedResponse<Template>>('/templates');
        return response.data;
    },

    getTemplate: async (id: string): Promise<Template> => {
        const response = await apiClient.get<{ template: Template }>(`/templates/${id}`);
        return response.data.template;
    },

    createTemplate: async (data: Partial<Template>): Promise<Template> => {
        const response = await apiClient.post<{ template: Template }>('/admin/templates', data);
        return response.data.template;
    },

    updateTemplate: async (id: string, data: Partial<Template>): Promise<Template> => {
        const response = await apiClient.put<{ template: Template }>(`/admin/templates/${id}`, data);
        return response.data.template;
    },

    deleteTemplate: async (id: string): Promise<void> => {
        await apiClient.delete(`/admin/templates/${id}`);
    }
};
