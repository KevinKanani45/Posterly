import apiClient from '../apiClient';
import type { User, AdminStats, AIRequest, UserStatus, PaginatedResponse } from '../../types';

export const adminService = {
    getUsers: async (page = 1, limit = 10): Promise<PaginatedResponse<User & { posterCount: number }>> => {
        const response = await apiClient.get<PaginatedResponse<User & { posterCount: number }>>('/admin/users', { params: { page, limit } });
        return response.data;
    },

    updateUserStatus: async (id: string, status: UserStatus): Promise<User> => {
        const response = await apiClient.put<{ user: User }>(`/admin/users/${id}/status`, { status });
        return response.data.user;
    },

    getStats: async (): Promise<AdminStats> => {
        const response = await apiClient.get<AdminStats>('/admin/stats');
        return response.data;
    },

    getAIConfig: async (): Promise<any> => {
        const response = await apiClient.get('/admin/ai-config');
        return response.data;
    },

    updateAIConfig: async (config: any): Promise<any> => {
        const response = await apiClient.put('/admin/ai-config', config);
        return response.data;
    },

    listAIRequests: async (page = 1, limit = 10): Promise<PaginatedResponse<AIRequest>> => {
        const response = await apiClient.get<PaginatedResponse<AIRequest>>('/admin/ai-requests', { params: { page, limit } });
        return response.data;
    }
};
