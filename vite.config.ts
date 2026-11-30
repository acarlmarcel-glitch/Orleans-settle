import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';
export default defineConfig({
  base: process.env.VITE_BASE || '/orleans-settle/',
  plugins: [react(), VitePWA({registerType:'autoUpdate',includeAssets:['icons/icon-192.png','icons/icon-512.png'],manifest:{name:'Orléans Settle',short_name:'Settle',description:'Plan a family move to Orléans, Ottawa',theme_color:'#0c6b63',background_color:'#f5faf8',display:'standalone',start_url:'./',icons:[{src:'icons/icon-192.png',sizes:'192x192',type:'image/png'},{src:'icons/icon-512.png',sizes:'512x512',type:'image/png'}]}})],
  test: { environment:'jsdom', setupFiles:'./tests/setup.ts' }
});
