export type UserRole = 'user' | 'admin';
export type UserStatus = 'active' | 'suspended';

export interface User {
    id: string;
    email: string;
    name: string;
    role: UserRole;
    status: UserStatus;
    lastLogin?: string;
    createdAt: string;
    updatedAt: string;
}

export interface AuthResponse {
    user: User;
    token: string;
}

export type PosterStatus = 'pending' | 'processing' | 'completed' | 'failed';

export interface CanvasElement {
    id: string;
    type: 'text' | 'image' | 'shape';
    content: string;
    position: {
        x: number;
        y: number;
    };
    size: {
        width: number;
        height: number;
    };
    style: {
        fontSize?: number;
        fontFamily?: string;
        fontWeight?: string;
        color?: string;
        backgroundColor?: string;
        textAlign?: 'left' | 'center' | 'right';
        opacity?: number;
        borderRadius?: number;
        [key: string]: any;
    };
}

export interface LayoutJSON {
    templateId?: string;
    elements: CanvasElement[];
    colors: {
        background: string;
        primary: string;
        secondary: string;
        text: string;
    };
    dimensions: {
        width: number;
        height: number;
    };
}

export interface Poster {
    id: string;
    userId: string;
    title: string;
    businessName: string;
    offerTitle: string;
    description: string;
    cta: string;
    brandColor: string;
    templateId: string;
    layoutJson: LayoutJSON;
    thumbnailUrl: string;
    fileUrl: string;
    status: PosterStatus;
    createdAt: string;
    updatedAt: string;
}

export interface PosterVersion {
    id: string;
    posterId: string;
    versionNumber: number;
    layoutJson: LayoutJSON;
    changesDescription?: string;
    createdAt: string;
}

export interface Template {
    id: string;
    name: string;
    description?: string;
    layoutRules: any;
    stylePresets: any;
    dimensions: {
        width: number;
        height: number;
    };
    previewUrl?: string;
    isActive: boolean;
    createdAt: string;
    updatedAt: string;
}

export type AIRequestType = 'layout_generation' | 'caption_generation' | 'regeneration';
export type AIRequestStatus = 'pending' | 'success' | 'failed';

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
    latencyMs?: number; // Added for convenience matching backend/frontend usage
    metadata?: any;
    createdAt: string;
}

export interface AdminStats {
    totalUsers: number;
    activeUsers: number;
    totalPosters: number;
    postersToday: number;
    aiStats: {
        totalRequests: number;
        successRate: number;
        errorRate: number;
        avgProcessingTime: number;
        avgLatencyMs: number;
    };
}

export interface ErrorResponse {
    error: {
        message: string;
        code: string;
        details?: any;
    };
}

export interface LoginData {
    email: string;
    password: string;
}

export interface RegisterData {
    email: string;
    password: string;
    confirmPassword: string;
    name: string;
}

export interface PaginatedResponse<T> {
    data: T[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
}
