import fs from 'fs';
import path from 'path';

export class StorageService {
    private static readonly UPLOADS_DIR = path.resolve('uploads/posters');

    static async init() {
        if (!fs.existsSync(this.UPLOADS_DIR)) {
            fs.mkdirSync(this.UPLOADS_DIR, { recursive: true });
        }
    }

    static async storeImage(imageBuffer: Buffer, userId: string, posterId: string): Promise<string> {
        const userDir = path.join(this.UPLOADS_DIR, userId);
        if (!fs.existsSync(userDir)) {
            fs.mkdirSync(userDir, { recursive: true });
        }

        const fileName = `${posterId}.png`;
        const filePath = path.join(userDir, fileName);

        await fs.promises.writeFile(filePath, imageBuffer);

        // Return relative URL path
        return `/uploads/posters/${userId}/${fileName}`;
    }

    static async deleteImage(imageUrl: string): Promise<void> {
        const relativePath = imageUrl.startsWith('/') ? imageUrl.slice(1) : imageUrl;
        const filePath = path.resolve(relativePath);

        if (fs.existsSync(filePath)) {
            await fs.promises.unlink(filePath);
        }
    }

    static async getImageBuffer(imageUrl: string): Promise<Buffer> {
        const relativePath = imageUrl.startsWith('/') ? imageUrl.slice(1) : imageUrl;
        const filePath = path.resolve(relativePath);
        return fs.promises.readFile(filePath);
    }
}
