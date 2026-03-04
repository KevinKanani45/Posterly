import { z } from 'zod';

export const registerSchema = z.object({
    email: z.string().email('Invalid email format'),
    password: z.string().min(8, 'Password must be at least 8 characters'),
    confirmPassword: z.string().min(8, 'Confirm Password must be at least 8 characters'),
    name: z.string().min(2, 'Name must be at least 2 characters')
}).refine((data) => data.password === data.confirmPassword, {
    message: "Passwords don't match",
    path: ["confirmPassword"]
});

export const loginSchema = z.object({
    email: z.string().email('Invalid email format'),
    password: z.string().min(1, 'Password is required')
});

export const posterCreationSchema = z.object({
    businessName: z.string().min(1, 'Business Name is required').max(50, 'Max 50 characters'),
    offerTitle: z.string().min(1, 'Offer/Title is required').max(100, 'Max 100 characters'),
    description: z.string().min(1, 'Description is required').max(300, 'Max 300 characters'),
    cta: z.string().min(1, 'Call to Action is required').max(30, 'Max 30 characters'),
    brandColor: z.string().regex(/^#[0-9A-Fa-f]{6}$/, 'Invalid hex color').optional(),
    templateId: z.string().optional()
});

export const templateSchema = z.object({
    name: z.string().min(3, 'Name must be at least 3 characters'),
    description: z.string().min(10, 'Description must be at least 10 characters'),
    config: z.object({
        width: z.number().positive(),
        height: z.number().positive(),
        backgroundColor: z.string().regex(/^#[0-9A-Fa-f]{6}$/, 'Invalid hex color')
    })
});
