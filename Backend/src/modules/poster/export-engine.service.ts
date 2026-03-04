import sharp from 'sharp';
import { StorageService } from '../../common/storage.service';

export class ExportEngineService {
    static async exportToPNG(posterBuffer: Buffer): Promise<Buffer> {
        return sharp(posterBuffer)
            .png()
            .toBuffer();
    }

    static async exportToJPG(posterBuffer: Buffer): Promise<Buffer> {
        return sharp(posterBuffer)
            .flatten({ background: '#ffffff' }) // Handle transparency
            .jpeg({ quality: 90 })
            .toBuffer();
    }

    static async generateThumbnail(posterBuffer: Buffer): Promise<Buffer> {
        return sharp(posterBuffer)
            .resize(300, 300, { fit: 'contain', background: '#ffffff' })
            .png()
            .toBuffer();
    }

    static async uploadAndGetUrls(posterBuffer: Buffer, userId: string, posterId: string): Promise<{
        thumbnailUrl: string;
        fileUrl: string;
    }> {
        const pngBuffer = await this.exportToPNG(posterBuffer);
        const thumbBuffer = await this.generateThumbnail(posterBuffer);

        const fileUrl = await StorageService.storeImage(pngBuffer, userId, `${posterId}_full`);
        const thumbnailUrl = await StorageService.storeImage(thumbBuffer, userId, `${posterId}_thumb`);

        return { fileUrl, thumbnailUrl };
    }
}
