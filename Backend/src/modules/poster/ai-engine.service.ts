import { GoogleGenerativeAI } from '@google/generative-ai';
import { LayoutJSON, AIRequestType, AIRequestStatus } from '../../types';
import { AIRequest } from '../../database/models';
import { StorageService } from '../../common/storage.service';
import crypto from 'crypto';

export class AIEngineService {
    private static genAI: GoogleGenerativeAI | null = null;

    private static getClient() {
        if (!this.genAI) {
            const apiKey = process.env.GEMINI_API_KEY;
            if (!apiKey) throw new Error('GEMINI_API_KEY is not defined');
            this.genAI = new GoogleGenerativeAI(apiKey);
        }
        return this.genAI;
    }

    private static extractEventDetails(prompt: string) {
        const text = prompt.replace(/\n/g, ' ');

        // Regex patterns for Date, Time, Venue
        const dateMatch = text.match(/(?:Date|On|At):\s*([^|.]+)|(\d{1,2}\s+(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\s+\d{4})|(\d{1,2}\/\d{1,2}\/\d{2,4})/i);
        const timeMatch = text.match(/(?:Time|Starts):\s*([^|.]+)|(\d{1,2}:\d{2}\s*(?:AM|PM|am|pm))|(\d{1,2}\s*(?:AM|PM|am|pm))/i);
        const venueMatch = text.match(/(?:Venue|Location|Place):\s*([^|.]+)|(?:at|in)\s+([A-Z][a-z]+(?:\s+[A-Z][a-z]+){1,5})/i);

        return {
            date: dateMatch ? (dateMatch[1] || dateMatch[2] || dateMatch[3]).trim() : "",
            time: timeMatch ? (timeMatch[1] || timeMatch[2] || timeMatch[3]).trim() : "",
            venue: venueMatch ? (venueMatch[1] || venueMatch[2]).trim() : ""
        };
    }

    private static getFallbackLayout(input: any): LayoutJSON {
        console.log('[AIEngine] Generating Smart Event Fallback Layout.');

        const userInput = input.prompt || "";
        const details = this.extractEventDetails(userInput);

        // Smart Title Extraction
        const rawTitle = input.offerTitle || input.prompt || "Special Event";
        const firstLine = rawTitle.split('\n')[0].trim();
        const words = firstLine.split(/\s+/);
        const title = words.length > 7 ? words.slice(0, 7).join(' ') + '...' : firstLine;

        const business = input.businessName || "Posterly Promotion";

        const layout: LayoutJSON = {
            templateId: "event-smart-fallback",
            dimensions: { width: 1080, height: 1350 },
            colors: {
                background: "#fefefe",
                text: "#020617",
                primary: "#2563eb",
                secondary: "#64748b"
            },
            elements: [
                // Business Header
                {
                    type: "text",
                    content: business.toUpperCase(),
                    position: { x: 540, y: 80 },
                    size: { width: 900, height: 50 },
                    style: { fontSize: 24, color: "#2563eb", fontWeight: "bold", zIndex: 20, textAlign: "center" }
                },
                // Main Title
                {
                    type: "text",
                    content: title,
                    position: { x: 540, y: 180 },
                    size: { width: 950, height: 160 },
                    style: { fontSize: 88, color: "#020617", fontWeight: "bold", zIndex: 20, textAlign: "center" }
                },
                // Primary Image (LoremFlickr First)
                {
                    type: "image",
                    content: `https://loremflickr.com/1080/850/${encodeURIComponent(title.split(' ')[0] || 'event')}`,
                    position: { x: 0, y: 400 },
                    size: { width: 1080, height: 600 },
                    style: { zIndex: 1, prompt: title }
                },
                // Event Details Overlay or Bottom
                {
                    type: "text",
                    content: details.date ? `DATE: ${details.date.toUpperCase()}` : "JOIN US SOON",
                    position: { x: 540, y: 1050 },
                    size: { width: 900, height: 60 },
                    style: { fontSize: 42, color: "#1e293b", fontWeight: "bold", zIndex: 20, textAlign: "center" }
                },
                {
                    type: "text",
                    content: details.time && details.venue ? `${details.time} | ${details.venue}` : (details.venue || details.time || "More details inside"),
                    position: { x: 540, y: 1130 },
                    size: { width: 950, height: 80 },
                    style: { fontSize: 32, color: "#475569", fontWeight: "normal", zIndex: 20, textAlign: "center" }
                },
                // CTA
                {
                    type: "text",
                    content: input.cta || "SCAN TO REGISTER",
                    position: { x: 540, y: 1250 },
                    size: { width: 800, height: 50 },
                    style: { fontSize: 28, color: "#2563eb", fontWeight: "bold", zIndex: 20, textAlign: "center" }
                }
            ] as any
        };

        return layout;
    }

    private static defaultPromptTemplate = `
You are a professional poster designer.
Canvas Size: 1080x1350.

DESIGN GUIDELINES:
- Create a balanced layout with Title, Main Visual, Details, and CTA.
- Z-INDEX: Image=1, Shape=10, Text=20.
- TEXT WRAPPING: You MUST provide 'size' {width, height} for ALL text elements.

Return ONLY a JSON object:
{
  "templateId": "string",
  "elements": [
    {
      "type": "text" | "shape" | "image",
      "content": "string",
      "position": { "x": number, "y": number },
      "size": { "width": number, "height": number },
      "style": { 
        "fontSize": number, 
        "color": "hex", 
        "fontWeight": "bold" | "normal",
        "prompt": "detailed image generation prompt",
        "zIndex": number,
        "borderRadius": number,
        "opacity": number
      }
    }
  ],
  "colors": { "background": "hex", "text": "hex", "primary": "hex", "secondary": "hex" },
  "dimensions": { "width": 1080, "height": 1350 }
}
`;

    static async generatePosterLayout(input: any, userId?: string): Promise<LayoutJSON> {
        const startTime = Date.now();
        const userInput = input.prompt || `Business: ${input.businessName}, Offer: ${input.offerTitle}, Details: ${input.description}`;

        const prompt = `Create a professional marketing poster based on this request: ${userInput}`;
        let aiRequest;

        try {
            aiRequest = await AIRequest.create({
                id: crypto.randomUUID(),
                userId,
                requestType: 'layout_generation',
                prompt: prompt,
                status: 'pending',
                createdAt: new Date(),
            } as any);

            // Favoring Flash for speed and quota resilience
            const modelNames = [
                "gemini-2.0-flash",
                "gemini-1.5-flash",
                "gemini-pro"
            ];

            let result;

            for (const modelName of modelNames) {
                try {
                    console.log(`[AIEngine] Trying model: ${modelName}...`);
                    const model = this.getClient().getGenerativeModel({ model: modelName });
                    result = await model.generateContent(`${this.defaultPromptTemplate}\n\n${prompt}`);

                    if (result && result.response) {
                        console.log(`[AIEngine] Successfully used model: ${modelName}`);
                        break;
                    }
                } catch (e: any) {
                    console.warn(`[AIEngine] Model ${modelName} failed:`, e.message);
                }
            }

            let layoutJson: LayoutJSON;

            if (!result) {
                console.warn('[AIEngine] AI failed. Using Smart Event Fallback.');
                layoutJson = this.getFallbackLayout(input);
            } else {
                try {
                    const content = result.response.text();
                    const cleanContent = content.replace(/```json/g, '').replace(/```/g, '').trim();
                    layoutJson = JSON.parse(cleanContent);
                } catch (e) {
                    console.error('[AIEngine] AI JSON parse error, using fallback.');
                    layoutJson = this.getFallbackLayout(input);
                }
            }

            // High Reliability Image Loop (LoremFlickr First)
            for (const element of layoutJson.elements) {
                if (element.type === 'text') {
                    // Safety check against instruction echoing
                    const low = element.content.toLowerCase();
                    if (low.startsWith('create a') || low.startsWith('design a') || low.startsWith('here is')) {
                        element.content = input.offerTitle || "Special Offer";
                    }
                    if (element.content.length > 200) {
                        element.content = element.content.substring(0, 200) + '...';
                    }
                }

                if (element.type === 'image') {
                    const imgPrompt = element.style?.prompt || userInput || "business";
                    const san = encodeURIComponent(imgPrompt.substring(0, 100).replace(/[^a-zA-Z0-9 ]/g, ''));

                    const urls = [
                        `https://loremflickr.com/1080/1080/${encodeURIComponent(imgPrompt.split(/\s+/)[0] || 'business')}`,
                        `https://pollinations.ai/p/${san}?width=1024&height=1024&nologo=true&enhance=true`
                    ];

                    let success = false;
                    for (const url of urls) {
                        try {
                            console.log(`[AIEngine] Image Attempt: ${url}`);
                            const response = await fetch(url);
                            if (response.ok) {
                                const buffer = Buffer.from(await response.arrayBuffer());
                                if (buffer.length > 5000) {
                                    element.content = await StorageService.storeImage(
                                        buffer,
                                        userId!,
                                        `ai_asset_${crypto.randomUUID()}`
                                    );
                                    success = true;
                                    break;
                                }
                            }
                        } catch (e) {
                            console.error(`[AIEngine] Image fetch failed: ${url}`);
                        }
                    }

                    if (!success) element.content = urls[0];
                }
            }

            await aiRequest.update({
                response: layoutJson,
                status: 'success',
                processingTimeMs: Date.now() - startTime
            });

            return layoutJson;
        } catch (error: any) {
            console.error('[AIEngine] Fatal error, returning fallback:', error.message);
            if (aiRequest) {
                await aiRequest.update({
                    status: 'failed',
                    errorMessage: error.message,
                    processingTimeMs: Date.now() - startTime
                });
            }
            return this.getFallbackLayout(input);
        }
    }
}
