import apiClient from '../apiClient';
import type { AuthResponse, LoginData, RegisterData, User } from '../../types';

export const authService = {
    login: async (data: LoginData): Promise<AuthResponse> => {
        const response = await apiClient.post<AuthResponse>('/auth/login', data);
        return response.data;
    },

    register: async (data: RegisterData): Promise<AuthResponse> => {
        const response = await apiClient.post<AuthResponse>('/auth/register', data);
        return response.data;
    },

    getCurrentUser: async (): Promise<User> => {
        const response = await apiClient.get<User>('/auth/me');
        return response.data;
    },

    updateProfile: async (data: { name: string }): Promise<{ user: User }> => {
        const response = await apiClient.put<{ user: User }>('/auth/profile', data);
        return response.data;
    },

    logout: () => {
        localStorage.removeItem('auth_token');
    }
};
