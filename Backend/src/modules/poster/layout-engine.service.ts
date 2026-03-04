import { createCanvas, registerFont, loadImage } from 'canvas';
import { LayoutJSON, Template } from '../../types';
import { StorageService } from '../../common/storage.service';
import sharp from 'sharp';

export class LayoutEngineService {
    static async renderPoster(layout: LayoutJSON, template?: Template): Promise<Buffer> {
        const { width, height } = layout.dimensions || { width: 1080, height: 1350 };
        const canvas = createCanvas(width, height);
        const ctx = canvas.getContext('2d');

        // 1. Background
        ctx.fillStyle = layout.colors.background || '#ffffff';
        ctx.fillRect(0, 0, width, height);

        // 2. Elements - Process in order (Background elements first, then sort by zIndex)
        const sortedElements = [...layout.elements].sort((a, b) => (a.style.zIndex || 0) - (b.style.zIndex || 0));

        for (const element of sortedElements) {
            if (element.type === 'image') {
                await this.renderImage(ctx, element);
            } else if (element.type === 'text') {
                this.renderText(ctx, element);
            } else if (element.type === 'shape') {
                this.renderShape(ctx, element);
            }
        }

        return canvas.toBuffer('image/png');
    }

    private static async renderImage(ctx: any, element: any) {
        const { content, position, size, style } = element;
        if (!content) return;

        try {
            console.log('[ImageEngine] Attempting to fetch image:', content);

            let buffer: Buffer | null = null;

            // Handle local paths vs remote URLs
            if (content.startsWith('/uploads/')) {
                console.log('[ImageEngine] Loading local asset:', content);
                buffer = await StorageService.getImageBuffer(content);
            } else {
                buffer = await this.fetchImageWithFallbacks(content, element.style.prompt);
            }

            if (!buffer) {
                throw new Error('All image fetch attempts failed');
            }

            // Convert to PNG via Sharp for Canvas compatibility
            const imageBuffer = await sharp(buffer).png().toBuffer();
            const image = await loadImage(imageBuffer);

            const oldAlpha = ctx.globalAlpha;
            if (style.opacity !== undefined) ctx.globalAlpha = style.opacity;

            ctx.drawImage(image, position.x, position.y, size.width, size.height);
            ctx.globalAlpha = oldAlpha;

        } catch (err) {
            console.error('[ImageEngine] Final image rendering failure:', err);
            // Fallback: draw a professional placeholder
            ctx.fillStyle = '#e5e7eb';
            ctx.fillRect(position.x, position.y, size.width, size.height);
            ctx.strokeStyle = '#9ca3af';
            ctx.lineWidth = 2;
            ctx.strokeRect(position.x + 5, position.y + 5, size.width - 10, size.height - 10);
        }
    }

    private static async fetchImageWithFallbacks(primaryUrl: string, prompt?: string): Promise<Buffer | null> {
        const sanitizedPrompt = prompt ? prompt.substring(0, 60).replace(/[^a-zA-Z0-9 ]/g, '').trim() : 'professional marketing';
        const encodedPrompt = encodeURIComponent(sanitizedPrompt);

        const sources = [
            { name: 'Pollinations AI', url: primaryUrl },
            { name: 'LoremFlickr (Stock)', url: `https://loremflickr.com/1080/1350/${encodeURIComponent(sanitizedPrompt.split(' ')[0] || 'business')}` },
            { name: 'Lexica Art (AI Search)', url: `https://lexica.art/api/v1/search?q=${encodedPrompt}` },
            { name: 'Fallback Placeholder', url: `https://placehold.co/1080x1350/f3f4f6/1f2937.png?text=${encodedPrompt.substring(0, 30)}` }
        ];

        for (const source of sources) {
            try {
                console.log(`[ImageEngine] Trying source: ${source.name}...`);
                let fetchUrl = source.url;

                // Special handling for Lexica API
                if (source.name === 'Lexica Art (AI Search)') {
                    try {
                        const apiRes = await fetch(fetchUrl);
                        if (!apiRes.ok) {
                            console.warn(`[ImageEngine] Lexica API returned status: ${apiRes.status}`);
                            continue;
                        }
                        const text = await apiRes.text();
                        const data = JSON.parse(text);
                        if (data.images && data.images.length > 0) {
                            fetchUrl = data.images[0].src;
                            console.log(`[ImageEngine] Found image on Lexica: ${fetchUrl}`);
                        } else {
                            continue;
                        }
                    } catch (e: any) {
                        console.warn(`[ImageEngine] Failed Lexica API: ${e.message}`);
                        continue;
                    }
                }

                const response = await fetch(fetchUrl, {
                    headers: {
                        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
                        'Accept': 'image/avif,image/webp,image/apng,image/svg+xml,image/*,*/*;q=0.8'
                    },
                    signal: AbortSignal.timeout(5000) as any
                });

                if (!response.ok) {
                    console.warn(`[ImageEngine] Source ${source.name} returned status: ${response.status}`);
                    continue;
                }

                const contentType = response.headers.get('content-type') || '';
                if (!contentType.includes('image') && !contentType.includes('application/octet-stream')) {
                    console.warn(`[ImageEngine] Source ${source.name} returned non-image content: ${contentType}`);
                    continue;
                }

                const arrayBuffer = await response.arrayBuffer();
                const buffer = Buffer.from(arrayBuffer);

                if (buffer.length > 500) {
                    console.log(`[ImageEngine] ✅ Successfully fetched from ${source.name} (${buffer.length} bytes)`);
                    return buffer;
                }
            } catch (err: any) {
                console.warn(`[ImageEngine] Failed fetch from ${source.name}: ${err.message}`);
            }
        }
        return null;
    }

    private static renderText(ctx: any, element: any) {
        const { content, position, size, style } = element;
        const fontSize = style.fontSize || 40;
        const fontWeight = style.fontWeight || 'normal';
        const fontFamily = style.fontFamily || 'Arial, sans-serif';
        const maxWidth = size?.width || 800;
        const lineHeight = fontSize * (style.lineHeight || 1.2);

        ctx.font = `${fontWeight} ${fontSize}px ${fontFamily}`;
        ctx.fillStyle = style.color || '#000000';
        ctx.textAlign = style.textAlign || 'left';
        ctx.textBaseline = 'top';

        const words = content.split(' ');
        let line = '';
        let y = position.y;

        const getTargetX = () => {
            if (ctx.textAlign === 'center') return position.x + maxWidth / 2;
            if (ctx.textAlign === 'right') return position.x + maxWidth;
            return position.x;
        };

        const targetX = getTargetX();

        for (let n = 0; n < words.length; n++) {
            const testLine = line + words[n] + ' ';
            const metrics = ctx.measureText(testLine);
            const testWidth = metrics.width;

            if (testWidth > maxWidth && n > 0) {
                ctx.fillText(line, targetX, y);
                line = words[n] + ' ';
                y += lineHeight;
            } else {
                line = testLine;
            }
        }
        ctx.fillText(line, targetX, y);
    }

    private static renderShape(ctx: any, element: any) {
        const { position, size, style } = element;
        ctx.fillStyle = style.color || '#000000';

        if (style.shapeType === 'circle') {
            ctx.beginPath();
            ctx.arc(position.x + size.width / 2, position.y + size.height / 2, size.width / 2, 0, Math.PI * 2);
            ctx.fill();
        } else {
            ctx.fillRect(position.x, position.y, size.width, size.height);
        }
    }

    static applyTemplate(layout: LayoutJSON, template: Template): LayoutJSON {
        // Apply template rules to layout
        return {
            ...layout,
            dimensions: template.dimensions,
            templateId: template.id
        };
    }
}
