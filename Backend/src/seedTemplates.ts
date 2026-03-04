import sequelize from './database/db';
import { Template } from './database/models';

const initialTemplates = [
    {
        name: 'Minimalist Clean',
        description: 'A clean and minimalist design for high-end boutique stores.',
        layoutRules: {
            elements: [
                { type: 'text', content: 'Business Name', position: { x: 50, y: 50 }, size: { width: 400, height: 50 }, style: { fontSize: 24, fontWeight: 'bold' } },
                { type: 'text', content: 'Offer Title', position: { x: 50, y: 150 }, size: { width: 900, height: 100 }, style: { fontSize: 48, fontWeight: 'black' } },
                { type: 'text', content: 'CTA', position: { x: 50, y: 800 }, size: { width: 300, height: 60 }, style: { fontSize: 20, fontWeight: 'bold', backgroundColor: '#000', color: '#fff' } }
            ]
        },
        stylePresets: {
            colors: { background: '#ffffff', primary: '#000000', secondary: '#f4f4f4', text: '#000000' }
        },
        dimensions: { width: 1080, height: 1350 },
        isActive: true
    },
    {
        name: 'Modern Gradient',
        description: 'Vibrant gradients for modern tech and lifestyle brands.',
        layoutRules: {
            elements: [
                { type: 'text', content: 'Headline', position: { x: 100, y: 300 }, size: { width: 800, height: 200 }, style: { fontSize: 60, fontWeight: 'black', textAlign: 'center' } }
            ]
        },
        stylePresets: {
            colors: { background: '#f0f4ff', primary: '#3b82f6', secondary: '#6366f1', text: '#1e293b' }
        },
        dimensions: { width: 1080, height: 1350 },
        isActive: true
    },
    {
        name: 'SaaS Premium Impact',
        description: 'High-conversion marketing template with bold hierarchy and clean SaaS aesthetics.',
        layoutRules: {
            elements: [
                { type: 'shape', position: { x: 0, y: 0 }, size: { width: 1080, height: 600 }, style: { shapeType: 'rect', color: '#f8fafc' } },
                { type: 'text', content: 'POSTERLY', position: { x: 80, y: 80 }, size: { width: 200, height: 40 }, style: { fontSize: 28, fontWeight: 'black', color: '#0f172a' } },
                { type: 'text', content: 'Design Your Future', position: { x: 80, y: 300 }, size: { width: 920, height: 160 }, style: { fontSize: 110, fontWeight: '900', color: '#0f172a', lineHeight: 1.1 } },
                { type: 'text', content: 'Create production-ready marketing assets in seconds with the power of generative AI.', position: { x: 80, y: 480 }, size: { width: 700, height: 100 }, style: { fontSize: 32, fontWeight: 'medium', color: '#64748b' } },
                { type: 'shape', position: { x: 80, y: 1150 }, size: { width: 320, height: 80 }, style: { shapeType: 'rect', color: '#2563eb' } },
                { type: 'text', content: 'GET STARTED NOW', position: { x: 120, y: 1172 }, size: { width: 240, height: 40 }, style: { fontSize: 24, fontWeight: 'bold', color: '#ffffff' } }
            ]
        },
        stylePresets: {
            colors: { background: '#ffffff', primary: '#2563eb', secondary: '#0f172a', text: '#0f172a' }
        },
        dimensions: { width: 1080, height: 1350 },
        isActive: true
    }
];

async function seed() {
    try {
        await sequelize.authenticate();
        console.log('Connection has been established successfully.');

        // Clear existing if needed or just sync
        // await Template.destroy({ where: {} });

        for (const t of initialTemplates) {
            await Template.findOrCreate({
                where: { name: t.name },
                defaults: t as any
            });
        }

        console.log('Templates seeded successfully!');
        process.exit(0);
    } catch (error) {
        console.error('Unable to seed database:', error);
        process.exit(1);
    }
}

seed();
