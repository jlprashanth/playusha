import { defineConfig, minimal2023Preset } from '@vite-pwa/assets-generator/config';

export default defineConfig({
  headLinkOptions: { preset: '2023' },
  preset: {
    ...minimal2023Preset,
    maskable: { ...minimal2023Preset.maskable, resizeOptions: { background: '#C6EDE8' } },
    apple: { ...minimal2023Preset.apple, resizeOptions: { background: '#C6EDE8' } },
  },
  images: ['public/icon.svg'],
});
