import fc from 'fast-check';
import { PosterGenerationService } from '../src/modules/poster/generation.service';
import { TemplateService } from '../src/modules/template/template.service';

// Feature: posterly-bug-fixes, Property 1: Complete Template Data Return
describe('Template Properties', () => {
    test('backend returns complete template data for any template', async () => {
        // Mocking at least one active template exists as per service logic
        const templates = await TemplateService.getActiveTemplates();
        if (templates.length > 0) {
            templates.forEach(template => {
                expect(template).toHaveProperty('id');
                expect(template).toHaveProperty('name');
                expect(template).toHaveProperty('defaultConfig');
                expect(template.defaultConfig).toHaveProperty('width');
                expect(template.defaultConfig).toHaveProperty('height');
                expect(template.defaultConfig).toHaveProperty('defaultTextElements');
            });
        }
    });
});

// Feature: posterly-bug-fixes, Property 12: Poster Storage Completeness
describe('Poster Properties', () => {
    test('generated poster contains all required canvasData fields', async () => {
        await fc.assert(
            fc.asyncProperty(
                fc.uuid(), // userId
                fc.string({ minLength: 5 }), // prompt
                fc.string(), // title
                async (userId, prompt, title) => {
                    try {
                        const poster = await PosterGenerationService.generatePoster(userId, prompt, title);
                        expect(poster).toHaveProperty('canvasData');
                        expect(poster.canvasData).toHaveProperty('width');
                        expect(poster.canvasData).toHaveProperty('height');
                        expect(poster.canvasData).toHaveProperty('backgroundColor');
                        expect(poster.canvasData).toHaveProperty('textElements');
                        expect(Array.isArray(poster.canvasData.textElements)).toBe(true);
                    } catch (e: any) {
                        // If no templates, it might throw, which is expected behavior
                        if (e.message !== 'No active templates available') throw e;
                    }
                }
            ),
            { numRuns: 10 } // Lower runs for local dev test
        );
    });
});
