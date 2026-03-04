export type UserRole = 'user' | 'admin';
export type UserStatus = 'active' | 'disabled' | 'suspended';
export type PosterStatus = 'draft' | 'completed' | 'archived';
export type AIRequestType = 'layout_generation' | 'caption_generation' | 'regeneration';
export type AIRequestStatus = 'pending' | 'success' | 'failed';

export interface User {
    id: string;
    email: string;
    password?: string;
    name: string;
    role: UserRole;
    status: UserStatus;
    createdAt: Date;
    updatedAt: Date;
    lastLogin?: Date;
}

export interface CanvasElement {
    type: 'text' | 'shape' | 'image';
    content: string;
    position: { x: number; y: number };
    size: { width: number; height: number };
    style: Record<string, any>;
}

export interface LayoutJSON {
    templateId: string;
    elements: CanvasElement[];
    colors: {
        background: string;
        primary: string;
        secondary: string;
        text: string;
    };
    dimensions: { width: number; height: number };
}

export interface Poster {
    id: string;
    userId: string;
    title: string;
    businessName?: string;
    offerTitle?: string;
    description?: string;
    cta?: string;
    brandColor?: string;
    templateId: string;
    layoutJson: LayoutJSON;
    thumbnailUrl?: string;
    fileUrl?: string;
    status: PosterStatus;
    createdAt: Date;
    updatedAt: Date;
}

export interface PosterVersion {
    id: string;
    posterId: string;
    versionNumber: number;
    layoutJson: LayoutJSON;
    changesDescription?: string;
    createdAt: Date;
}

export interface Template {
    id: string;
    name: string;
    description?: string;
    layoutRules: any;
    stylePresets: any;
    dimensions: { width: number; height: number };
    previewUrl?: string;
    isActive: boolean;
    createdAt: Date;
    updatedAt: Date;
}

export interface AIRequest {
    id: string;
    userId?: string;
    posterId?: string;
    requestType: AIRequestType;
    prompt: string;
    response?: any;
    status: AIRequestStatus;
    errorMessage?: string;
    processingTimeMs?: number;
    createdAt: Date;
}

// API Request/Response Types
export interface ErrorResponse {
    error: {
        message: string;
        code: string;
        details?: any;
    };
}

export interface PaginatedResponse<T> {
    data: T[];
    pagination: {
        total: number;
        page: number;
        limit: number;
        totalPages: number;
    };
}
