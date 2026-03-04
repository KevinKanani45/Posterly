import { Request, Response, NextFunction } from 'express';
import { validationResult, body } from 'express-validator';

export const validate = (req: Request, res: Response, next: NextFunction) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({
            error: {
                message: 'Validation failed',
                code: 'VALIDATION_ERROR',
                details: errors.array()
            }
        });
    }
    next();
};

export const registerValidation = [
    body('email').isEmail().withMessage('Invalid email format'),
    body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters long'),
    body('name').notEmpty().withMessage('Name is required'),
    validate
];

export const loginValidation = [
    body('email').isEmail().withMessage('Invalid email format'),
    body('password').notEmpty().withMessage('Password is required'),
    validate
];

export const posterCreationValidation = [
    body('prompt').optional().isString().isLength({ min: 1 }).withMessage('Prompt cannot be empty'),
    body('businessName').optional().isLength({ max: 50 }).withMessage('Business Name max 50 characters'),
    body('offerTitle').optional().isLength({ max: 100 }).withMessage('Offer/Title max 100 characters'),
    body('description').optional().isLength({ max: 300 }).withMessage('Description max 300 characters'),
    body('cta').optional().isLength({ max: 30 }).withMessage('Call to Action max 30 characters'),
    body('brandColor').optional().isHexColor().withMessage('Invalid hex color format'),
    validate
];

export const posterUpdateValidation = [
    body('title').optional().trim().escape(),
    body('businessName').optional().isLength({ max: 50 }),
    body('offerTitle').optional().isLength({ max: 100 }),
    body('description').optional().isLength({ max: 300 }),
    body('cta').optional().isLength({ max: 30 }),
    body('layoutJson').optional().isObject(),
    validate
];
