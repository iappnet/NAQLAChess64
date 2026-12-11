import {defineConfig} from 'vite';
import react from '@vitejs/plugin-react';
import tailwind from '@tailwindcss/vite';
import {existsSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
const root=fileURLToPath(new URL('.',import.meta.url));
export default defineConfig({root,define:{__MAIA_ENABLED__:JSON.stringify(existsSync(new URL('./public/engines/maia3-5m/provenance.json',import.meta.url)))},plugins:[react(),tailwind()],server:{port:5173,strictPort:true,proxy:{'/api':{target:'http://127.0.0.1:8787',changeOrigin:false},'/fcm-sw.js':{target:'http://127.0.0.1:8787',changeOrigin:false}}},build:{outDir:'dist',emptyOutDir:true,sourcemap:false,target:'es2022'}});
