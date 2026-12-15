import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
    plugins: [
        react({
            babel: {
                plugins: [
                    // Explicitly disable styled-jsx
                ]
            }
        })
    ],
    server: {
        port: 3000,
        proxy: {
            '/api': {
                target: process.env.VITE_API_TARGET || 'http://localhost:5000',
                changeOrigin: true,
            }
        }
    },
    esbuild: {
        // Disable JSX factory that might interfere
        jsxFactory: 'React.createElement',
        jsxFragment: 'React.Fragment'
    }
})
