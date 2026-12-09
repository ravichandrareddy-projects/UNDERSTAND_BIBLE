import createMiddleware from 'next-intl/middleware';
import { routing } from './i18n/navigation';

export default createMiddleware(routing);

export const config = {
  matcher: [
    '/',
    '/(en|te|hi|ta|kn|ml|mr|bn|ur|ar|es|pt|fr|de|ru|zh|ja|ko|id|sw)/:path*',
  ],
};
