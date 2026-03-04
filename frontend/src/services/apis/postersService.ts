import apiClient from '../apiClient';
import type { Poster } from '../../types';

export const postersService = {
    getPosters: async (page = 1, limit = 10): Promise<{ data: Poster[], total: number, page: number, totalPages: number }> => {
        const response = await apiClient.get('/posters', { params: { page, limit } });
        return response.data;
    },

    getPoster: async (id: string): Promise<Poster> => {
        const response = await apiClient.get<{ poster: Poster }>(`/posters/${id}`);
        return response.data.poster;
    },

    createPoster: async (data: {
        businessName?: string;
        offerTitle?: string;
        description?: string;
        cta?: string;
        brandColor?: string;
        prompt?: string;
    }): Promise<Poster> => {
        const response = await apiClient.post<{ poster: Poster }>('/posters/create', data);
        return response.data.poster;
    },

    updatePoster: async (id: string, data: Partial<Poster>): Promise<Poster> => {
        const response = await apiClient.put<{ poster: Poster }>(`/posters/${id}`, data);
        return response.data.poster;
    },

    deletePoster: async (id: string): Promise<void> => {
        await apiClient.delete(`/posters/${id}`);
    },

    duplicatePoster: async (id: string): Promise<Poster> => {
        const response = await apiClient.post<{ poster: Poster }>(`/posters/${id}/duplicate`);
        return response.data.poster;
    },

    regeneratePoster: async (id: string): Promise<Poster> => {
        const response = await apiClient.post<{ poster: Poster }>(`/posters/${id}/regenerate`);
        return response.data.poster;
    },

    exportPoster: async (id: string, format: 'png' | 'jpg'): Promise<Blob> => {
        const response = await apiClient.post(`/posters/${id}/export`, { format }, { responseType: 'blob' });
        return response.data;
    }
};
