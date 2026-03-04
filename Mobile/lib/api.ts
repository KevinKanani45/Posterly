import AsyncStorage from '@react-native-async-storage/async-storage';

// Your machine's LAN IP — update this if your IP changes or when connecting from a different network
export const SERVER_BASE = 'http://192.168.2.26:3000';
const BASE_URL = `${SERVER_BASE}/api`;

/** Converts a relative server path (e.g. /uploads/...) to a full URL */
export function resolveImageUrl(url?: string | null): string | undefined {
    if (!url) return undefined;
    if (url.startsWith('http')) return url;
    return `${SERVER_BASE}${url}`;
}

async function getToken(): Promise<string | null> {
    return AsyncStorage.getItem('token');
}

async function request<T>(
    path: string,
    options: RequestInit = {}
): Promise<T> {
    const token = await getToken();
    const headers: Record<string, string> = {
        'Content-Type': 'application/json',
        ...(options.headers as Record<string, string>),
    };
    if (token) {
        headers['Authorization'] = `Bearer ${token}`;
    }

    const res = await fetch(`${BASE_URL}${path}`, {
        ...options,
        headers,
    });

    const text = await res.text();
    const data = text ? JSON.parse(text) : {};

    if (!res.ok) {
        throw new Error(data?.error?.message || 'Something went wrong');
    }

    return data as T;
}

export const api = {
    // Auth
    login: (email: string, password: string) =>
        request<{ token: string; user: any }>('/auth/login', {
            method: 'POST',
            body: JSON.stringify({ email, password }),
        }),
    register: (name: string, email: string, password: string) =>
        request<{ token: string; user: any }>('/auth/register', {
            method: 'POST',
            body: JSON.stringify({ name, email, password }),
        }),
    me: () => request<{ user: any }>('/auth/me'),
    logout: () => request('/auth/logout', { method: 'POST' }),
    updateProfile: (data: any) =>
        request('/auth/profile', { method: 'PUT', body: JSON.stringify(data) }),

    // Posters
    getPosters: (page = 1, limit = 20) =>
        request<{ data: any[]; total: number; page: number }>(`/posters?page=${page}&limit=${limit}`),
    getPoster: (id: string) => request<{ poster: any }>(`/posters/${id}`),
    createPoster: (data: any) =>
        request<{ poster: any }>('/posters/create', {
            method: 'POST',
            body: JSON.stringify(data),
        }),
    updatePoster: (id: string, data: any) =>
        request<{ poster: any }>(`/posters/${id}`, {
            method: 'PUT',
            body: JSON.stringify(data),
        }),
    deletePoster: (id: string) =>
        request(`/posters/${id}`, { method: 'DELETE' }),
    duplicatePoster: (id: string) =>
        request<{ poster: any }>(`/posters/${id}/duplicate`, { method: 'POST' }),
    regeneratePoster: (id: string) =>
        request<{ poster: any }>(`/posters/${id}/regenerate`, { method: 'POST' }),

    // Templates
    getTemplates: () => request<any[]>('/templates'),

    // Admin
    adminGetStats: () => request<any>('/admin/stats'),
    adminGetUsers: (page = 1) =>
        request<{ data: any[]; total: number }>(`/admin/users?page=${page}`),
    adminUpdateUserStatus: (id: string, status: string) =>
        request(`/admin/users/${id}/status`, {
            method: 'PUT',
            body: JSON.stringify({ status }),
        }),
    adminGetTemplates: () => request<any>('/admin/templates'),
    adminCreateTemplate: (data: any) =>
        request('/admin/templates', { method: 'POST', body: JSON.stringify(data) }),
    adminUpdateTemplate: (id: string, data: any) =>
        request(`/admin/templates/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
    adminDeleteTemplate: (id: string) =>
        request(`/admin/templates/${id}`, { method: 'DELETE' }),
    adminGetAIRequests: (page = 1) =>
        request<{ data: any[]; total: number }>(`/admin/ai-requests?page=${page}`),
};
