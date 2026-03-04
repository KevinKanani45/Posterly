import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import User from '../../database/models/User';
import { User as UserType } from '../../types';

export class AuthService {
    private static readonly SALT_ROUNDS = 10;
    private static get jwtSecret(): string {
        return process.env.JWT_SECRET || 'posterly_secret';
    }
    private static readonly JWT_EXPIRES_IN = '24h';

    static async hashPassword(password: string): Promise<string> {
        return bcrypt.hash(password, this.SALT_ROUNDS);
    }

    static async comparePassword(password: string, hash: string): Promise<boolean> {
        return bcrypt.compare(password, hash);
    }

    static generateToken(userId: string, role: string): string {
        return jwt.sign({ userId, role }, this.jwtSecret, {
            expiresIn: this.JWT_EXPIRES_IN,
        });
    }

    static verifyToken(token: string): any {
        return jwt.verify(token, this.jwtSecret);
    }

    static async getUserById(userId: string): Promise<UserType | null> {
        const user = await User.findByPk(userId);
        if (!user) return null;
        const userResponse = user.toJSON() as UserType;
        delete userResponse.password;
        return userResponse;
    }

    static async register(userData: Partial<UserType>): Promise<{ user: UserType; token: string }> {
        const { email, password, name } = userData;

        if (!email || !password || !name) {
            throw new Error('Email, password, and name are required');
        }

        const existingUser = await User.findOne({ where: { email } });
        if (existingUser) {
            throw new Error('User already exists with this email');
        }

        const hashedPassword = await this.hashPassword(password);
        const user = await User.create({
            email,
            password: hashedPassword,
            name,
            role: 'user',
        } as any);

        const token = this.generateToken(user.id, user.role);

        const userResponse = user.toJSON() as UserType;
        delete userResponse.password;

        return { user: userResponse, token };
    }

    static async login(email: string, password: string): Promise<{ user: UserType; token: string }> {
        const user = await User.findOne({ where: { email } });
        if (!user) {
            throw new Error('Invalid email or password');
        }

        const isMatch = await this.comparePassword(password, user.password);
        if (!isMatch) {
            throw new Error('Invalid email or password');
        }

        const token = this.generateToken(user.id, user.role);

        const userResponse = user.toJSON() as UserType;
        delete userResponse.password;

        return { user: userResponse, token };
    }

    static async updateProfile(userId: string, data: { name?: string }): Promise<UserType> {
        const user = await User.findByPk(userId);
        if (!user) {
            throw new Error('User not found');
        }

        if (data.name) {
            user.name = data.name;
        }

        await user.save();

        const userResponse = user.toJSON() as UserType;
        delete userResponse.password;

        return userResponse;
    }
}
