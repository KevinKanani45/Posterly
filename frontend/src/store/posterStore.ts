import { create } from 'zustand';
import type { Poster, Template } from '../types';
import { postersService } from '../services/apis/postersService';
import { templatesService } from '../services/apis/templatesService';

interface PosterState {
    posters: Poster[];
    templates: Template[];
    currentPoster: Poster | null;
    isLoading: boolean;
    error: string | null;
    total: number;
    page: number;
    totalPages: number;

    fetchTemplates: () => Promise<void>;
    fetchPosters: (page?: number) => Promise<void>;
    fetchPosterById: (id: string) => Promise<Poster>;
    createPoster: (data: {
        businessName?: string;
        offerTitle?: string;
        description?: string;
        cta?: string;
        brandColor?: string;
        templateId?: string;
        prompt?: string;
    }) => Promise<Poster>;
    updatePoster: (id: string, data: Partial<Poster>) => Promise<void>;
    duplicatePoster: (id: string) => Promise<void>;
    regeneratePoster: (id: string) => Promise<void>;
    exportPoster: (id: string, format: 'png' | 'jpg') => Promise<Blob>;
    deletePoster: (id: string) => Promise<void>;
    setCurrentPoster: (poster: Poster | null) => void;
    clearError: () => void;
}

export const usePosterStore = create<PosterState>((set) => ({
    posters: [],
    templates: [],
    currentPoster: null,
    isLoading: false,
    error: null,
    total: 0,
    page: 1,
    totalPages: 0,

    fetchTemplates: async () => {
        set({ isLoading: true, error: null });
        try {
            const response = await templatesService.getTemplates();
            set({ templates: response.data, isLoading: false });
        } catch (error: any) {
            set({
                error: error.response?.data?.error?.message || 'Failed to fetch templates',
                isLoading: false
            });
        }
    },

    fetchPosters: async (page = 1) => {
        set({ isLoading: true, error: null });
        try {
            const { data, total, totalPages } = await postersService.getPosters(page);
            set({ posters: data, total, totalPages, page, isLoading: false });
        } catch (error: any) {
            set({
                error: error.response?.data?.error?.message || 'Failed to fetch posters',
                isLoading: false
            });
        }
    },

    fetchPosterById: async (id: string) => {
        set({ isLoading: true, error: null });
        try {
            const poster = await postersService.getPoster(id);
            set({ currentPoster: poster, isLoading: false });
            return poster;
        } catch (error: any) {
            set({
                error: error.response?.data?.error?.message || 'Failed to fetch poster',
                isLoading: false
            });
            throw error;
        }
    },

    createPoster: async (data) => {
        set({ isLoading: true, error: null });
        try {
            const poster = await postersService.createPoster(data);
            set((state) => ({
                posters: [poster, ...state.posters],
                currentPoster: poster,
                isLoading: false
            }));
            return poster;
        } catch (error: any) {
            set({
                error: error.response?.data?.error?.message || 'Failed to create poster',
                isLoading: false
            });
            throw error;
        }
    },

    updatePoster: async (id, data) => {
        set({ isLoading: true, error: null });
        try {
            const updatedPoster = await postersService.updatePoster(id, data);
            set((state) => ({
                posters: state.posters.map((p) => (p.id === id ? updatedPoster : p)),
                currentPoster: state.currentPoster?.id === id ? updatedPoster : state.currentPoster,
                isLoading: false,
            }));
        } catch (error: any) {
            set({
                error: error.response?.data?.error?.message || 'Failed to update poster',
                isLoading: false
            });
            throw error;
        }
    },

    duplicatePoster: async (id) => {
        set({ isLoading: true, error: null });
        try {
            const poster = await postersService.duplicatePoster(id);
            set((state) => ({
                posters: [poster, ...state.posters],
                isLoading: false,
            }));
        } catch (error: any) {
            set({
                error: error.response?.data?.error?.message || 'Failed to duplicate poster',
                isLoading: false
            });
            throw error;
        }
    },

    regeneratePoster: async (id) => {
        set({ isLoading: true, error: null });
        try {
            const poster = await postersService.regeneratePoster(id);
            set((state) => ({
                posters: state.posters.map((p) => (p.id === id ? poster : p)),
                currentPoster: state.currentPoster?.id === id ? poster : state.currentPoster,
                isLoading: false,
            }));
        } catch (error: any) {
            set({
                error: error.response?.data?.error?.message || 'Failed to regenerate poster',
                isLoading: false
            });
            throw error;
        }
    },

    exportPoster: async (id, format) => {
        try {
            return await postersService.exportPoster(id, format);
        } catch (error: any) {
            set({ error: 'Failed to export poster' });
            throw error;
        }
    },

    deletePoster: async (id) => {
        set({ isLoading: true, error: null });
        try {
            await postersService.deletePoster(id);
            set((state) => ({
                posters: state.posters.filter((p) => p.id !== id),
                currentPoster: state.currentPoster?.id === id ? null : state.currentPoster,
                isLoading: false,
            }));
        } catch (error: any) {
            set({
                error: error.response?.data?.error?.message || 'Failed to delete poster',
                isLoading: false
            });
            throw error;
        }
    },

    setCurrentPoster: (poster) => set({ currentPoster: poster }),
    clearError: () => set({ error: null }),
}));
