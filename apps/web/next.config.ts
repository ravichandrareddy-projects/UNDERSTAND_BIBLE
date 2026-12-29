import type { NextConfig } from 'next';
import createNextIntlPlugin from 'next-intl/plugin';

const withNextIntl = createNextIntlPlugin('./i18n/request.ts');
const isTauriStaticBuild = process.env.TAURI_BUILD === '1';

const nextConfig: NextConfig = {
  env: {
    NEXT_PUBLIC_IS_TAURI: isTauriStaticBuild ? '1' : '0',
  },
  ...(isTauriStaticBuild
    ? {
        output: 'export',
        images: { unoptimized: true },
      }
    : {}),
};

export default withNextIntl(nextConfig);
