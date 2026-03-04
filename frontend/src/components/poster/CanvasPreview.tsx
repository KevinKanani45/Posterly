import React, { useEffect, useRef } from 'react';
import type { LayoutJSON } from '../../types';

interface CanvasPreviewProps {
    layout: LayoutJSON;
    width?: number;
    height?: number;
    className?: string;
}

export const CanvasPreview: React.FC<CanvasPreviewProps> = ({ layout, width = 500, height = 500, className }) => {
    const canvasRef = useRef<HTMLCanvasElement>(null);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        // Clear canvas
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        // 1. Background
        ctx.fillStyle = layout.colors.background;
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        // Scale factors
        const scaleX = canvas.width / (layout.dimensions?.width || 3000);
        const scaleY = canvas.height / (layout.dimensions?.height || 3000);

        // 2. Elements
        layout.elements.forEach((element) => {
            ctx.save();
            
            if (element.type === 'text') {
                const fontSize = (element.style.fontSize || 100) * scaleX;
                const fontWeight = element.style.fontWeight || 'normal';
                const fontFamily = element.style.fontFamily || 'sans-serif';
                const maxWidth = (element.size?.width || (layout.dimensions?.width || 1080) - 200) * scaleX;
                const lineHeight = fontSize * (element.style.lineHeight || 1.2);

                ctx.font = `${fontWeight} ${fontSize}px ${fontFamily}`;
                ctx.fillStyle = element.style.color || layout.colors.text;
                ctx.textAlign = (element.style.textAlign as CanvasTextAlign) || 'left';
                ctx.textBaseline = 'top';

                const targetX = (element.position.x * scaleX) + (
                    ctx.textAlign === 'center' ? maxWidth / 2 :
                    ctx.textAlign === 'right' ? maxWidth : 0
                );

                const words = element.content.split(' ');
                let line = '';
                let y = element.position.y * scaleY;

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
            } else if (element.type === 'shape') {
                ctx.fillStyle = element.style.color || layout.colors.primary;
                if (element.style.shapeType === 'circle') {
                    ctx.beginPath();
                    ctx.arc(
                        (element.position.x + element.size.width / 2) * scaleX,
                        (element.position.y + element.size.height / 2) * scaleY,
                        (element.size.width / 2) * scaleX,
                        0,
                        Math.PI * 2
                    );
                    ctx.fill();
                } else {
                    ctx.fillRect(
                        element.position.x * scaleX,
                        element.position.y * scaleY,
                        element.size.width * scaleX,
                        element.size.height * scaleY
                    );
                }
            }
            
            ctx.restore();
        });
    }, [layout, width, height]);

    return (
        <canvas
            ref={canvasRef}
            width={width}
            height={height}
            className={className}
            style={{ maxWidth: '100%', height: 'auto', border: '1px solid #e5e7eb', borderRadius: '8px' }}
        />
    );
};
