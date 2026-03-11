import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import { visualizer } from 'rollup-plugin-visualizer';
import viteCompression from 'vite-plugin-compression';

// https://vitejs.dev/config/
export default defineConfig({
    plugins: [
        react(),
        // Bundle analyzer for optimization insights
        visualizer({
            filename: 'dist/stats.html',
            open: false,
            gzipSize: true,
            brotliSize: true,
        }),
        // Gzip/Brotli compression for production
        viteCompression({
            algorithm: 'gzip',
            ext: '.gz',
            threshold: 1024,
        }),
        viteCompression({
            algorithm: 'brotliCompress',
            ext: '.br',
            threshold: 1024,
        }),
    ],
    resolve: {
        alias: {
            '@': path.resolve(__dirname, 'src'),
        },
    },
    envPrefix: 'VITE_',
    envFile: {
        building: '.env',
        serving: '.env'
    },
    server: {
        port: 5173,
        hmr: true,
        proxy: {
            '/api': {
                target: 'http://localhost:5000',
                changeOrigin: true,
                secure: false,
            },
        },
    },
    build: {
        target: 'esnext', // Use modern JS for smaller bundles
        cssCodeSplit: true,
        minify: 'terser',
        // Enable Subresource Integrity (SRI) for security
        sri: {
            hashFuncnames: ['SHA-384'],
        },
        terserOptions: {
            compress: {
                drop_console: true,
                drop_debugger: true,
                pure_funcs: ['console.log', 'console.info', 'console.debug'],
                // Enable additional compression
                passes: 2,
                // Remove unused code
                dead_code: true,
                // Optimize conditionals
                conditionals: true,
                // Evaluate constant expressions
                evaluate: true,
                // Remove unused variables
                unused: true,
            },
            mangle: {
                safari10: true,
            },
        },
        rollupOptions: {
            output: {
                // Simplified chunking to avoid circular dependencies
                // Group all node_modules together to prevent initialization order issues
                manualChunks: (id) => {
                    // Vendor chunks - keep it simple to avoid circular deps
                    if (id.includes('node_modules')) {
                        // Group heavy charting libraries separately
                        if (id.includes('recharts') || id.includes('d3-')) {
                            return 'vendor-charts';
                        }
                        // Group all other vendors together to avoid circular deps
                        return 'vendor';
                    }
                    // App code splitting
                    if (id.includes('/src/pages/')) {
                        return 'pages';
                    }
                    if (id.includes('/src/components/')) {
                        return 'components';
                    }
                },
                chunkFileNames: 'assets/js/[name]-[hash].js',
                entryFileNames: 'assets/js/[name]-[hash].js',
                assetFileNames: (assetInfo) => {
                    const info = assetInfo.name?.split('.') || [];
                    const ext = info[info.length - 1];
                    if (/\.(png|jpe?g|gif|svg|webp|ico)$/i.test(assetInfo.name || '')) {
                        return `assets/images/[name]-[hash].${ext}`;
                    }
                    if (/\.(css)$/i.test(assetInfo.name || '')) {
                        return `assets/css/[name]-[hash].${ext}`;
                    }
                    return 'assets/[name]-[hash].[ext]';
                },
                // Inline small assets to reduce HTTP requests
                inlineDynamicImports: false,
            },
        },
        sourcemap: false,
        // Enable reportCompressedSize for gzip analysis
        reportCompressedSize: true,
        // Chunk size warning limit
        chunkSizeWarningLimit: 500,
    },
    // Optimize dependencies
    optimizeDeps: {
        include: [
            'react',
            'react-dom',
            'react-router-dom',
        ],
        // Exclude rarely used deps from optimization
        exclude: [],
    },
});
