/**
 * Image Optimization Script
 * Converts images to WebP format and creates responsive variants
 * Run with: node scripts/optimize-images.mjs
 */

import sharp from 'sharp';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PUBLIC_DIR = path.join(__dirname, '../public');
const OUTPUT_DIR = path.join(PUBLIC_DIR, 'images');

// Create output directory if it doesn't exist
if (!fs.existsSync(OUTPUT_DIR)) {
    fs.mkdirSync(OUTPUT_DIR, { recursive: true });
}

// Image configurations for different use cases
const imageConfigs = [
    {
        name: 'hero',
        input: 'valentines-hero.jpg',
        variants: [
            { suffix: '-sm', width: 640, quality: 80 },
            { suffix: '-md', width: 1280, quality: 80 },
            { suffix: '-lg', width: 1920, quality: 85 },
        ]
    },
    {
        name: 'logo',
        input: 'medhelm-logo.svg',
        // SVG optimization doesn't need WebP conversion
        optimize: true
    }
];

async function optimizeImage(config) {
    const inputPath = path.join(PUBLIC_DIR, config.input);

    // Skip if input doesn't exist
    if (!fs.existsSync(inputPath)) {
        console.log(`⚠️  Skipping ${config.input} - file not found`);
        return;
    }

    console.log(`\n📦 Processing: ${config.input}`);

    // Handle SVG optimization
    if (config.input.endsWith('.svg')) {
        try {
            const svgContent = fs.readFileSync(inputPath, 'utf8');
            // Basic SVG optimization - remove comments, unnecessary whitespace
            const optimizedSvg = svgContent
                .replace(/<!--[\s\S]*?-->/g, '')
                .replace(/>\s+</g, '><')
                .replace(/\s{2,}/g, ' ');

            fs.writeFileSync(path.join(OUTPUT_DIR, 'medhelm-logo.svg'), optimizedSvg);
            console.log(`✅ Optimized SVG: ${config.input} (${optimizedSvg.length} bytes)`);
        } catch (error) {
            console.error(`❌ Error optimizing SVG: ${error.message}`);
        }
        return;
    }

    // Process JPEG/PNG images
    try {
        const originalImage = sharp(inputPath);
        const metadata = await originalImage.metadata();

        console.log(`   Original: ${metadata.width}x${metadata.height}, ${(fs.statSync(inputPath).size / 1024).toFixed(1)}KB`);

        // Create WebP variants
        for (const variant of config.variants) {
            const outputName = `${config.name}${variant.suffix}.webp`;
            const outputPath = path.join(OUTPUT_DIR, outputName);

            await originalImage
                .resize(variant.width, null, { withoutEnlargement: true })
                .webp({ quality: variant.quality })
                .toFile(outputPath);

            const outputSize = fs.statSync(outputPath).size;
            console.log(`   ✅ Created ${outputName}: ${variant.width}w, ${(outputSize / 1024).toFixed(1)}KB`);
        }

        // Also keep a fallback JPEG for older browsers
        const fallbackName = `${config.name}-fallback.jpg`;
        const fallbackPath = path.join(OUTPUT_DIR, fallbackName);

        await originalImage
            .resize(1920, null, { withoutEnlargement: true })
            .jpeg({ quality: 85, progressive: true })
            .toFile(fallbackPath);

        const fallbackSize = fs.statSync(fallbackPath).size;
        console.log(`   ✅ Created ${fallbackName}: ${(fallbackSize / 1024).toFixed(1)}KB`);

    } catch (error) {
        console.error(`❌ Error processing ${config.input}: ${error.message}`);
    }
}

async function main() {
    console.log('🚀 Starting image optimization...\n');

    for (const config of imageConfigs) {
        await optimizeImage(config);
    }

    console.log('\n✨ Image optimization complete!');
    console.log(`📁 Optimized images saved to: ${OUTPUT_DIR}`);
}

main().catch(console.error);
