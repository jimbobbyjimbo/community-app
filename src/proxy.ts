import { auth } from '@/lib/auth/server';

export default auth.middleware({
  loginUrl: '/auth/sign-in',
  publicRoutes: ['/', '/auth', '/invitation', '/webhooks', '/legals'],
});

export const config = {
  matcher: [
    '/((?!_next|media/|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)',
    '/api/((?!auth|email).*)',
    '/feed/(.*)',
  ],
};
