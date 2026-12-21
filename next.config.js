/** @type {import('next').NextConfig} */
const { buildCspHeader } = require('@navikt/nav-dekoratoren-moduler/ssr');

const basePath = '/arbeid/registrering';

const appSecurityPolicy = {
    'default-src': ["'self'", '*.nav.no', '*.labs.nais.no'],
    'script-src-elem': ["'self'", "'unsafe-eval'", "'unsafe-inline'"],
    'style-src': ["'self'", "'unsafe-inline'", '*.nav.no', '*.labs.nais.no'],
    'style-src-elem': ["'self'", '*.nav.no', '*.labs.nais.no'],
    'img-src': ["'self'", 'data:', '*.difi.no'],
    'connect-src': ["'self'", '*.nav.no', '*.labs.nais.no'],
};

// Playwright kjører `next dev`. Dev Tools-merket injiserer inline-stiler som CSP-en blokkerer,
// og innhold uten stiler gir falsk horisontal overflow i UU-testene. Gjelder bare E2E-kjøringer.
const erE2eKjoring = process.env.UU_TEST === '1' || process.env.UU_DEKORATOR_SMOKE === '1';

const nextConfig = {
    allowedDevOrigins: ['127.0.0.1'],
    ...(erE2eKjoring && { devIndicators: false }),
    experimental: {
        optimizePackageImports: ['@navikt/ds-react', '@navikt/aksel-icons'],
    },
    reactStrictMode: true,
    basePath,
    assetPrefix: process.env.NEXT_PUBLIC_ASSET_PREFIX,
    trailingSlash: false,
    output: 'standalone',
    productionBrowserSourceMaps: true,
    publicRuntimeConfig: {
        basePath,
    },
    async headers() {
        const dekoratorEnv = process.env.DEKORATOR_ENV;
        const csp = await buildCspHeader(appSecurityPolicy, { env: dekoratorEnv });

        return [
            {
                // Apply these headers to all routes in your application.
                source: '/:path*',
                headers: [
                    {
                        key: 'X-DNS-Prefetch-Control',
                        value: 'on',
                    },
                    {
                        key: 'Strict-Transport-Security',
                        value: 'max-age=63072000; includeSubDomains; preload',
                    },
                    {
                        key: 'X-XSS-Protection',
                        value: '1; mode=block',
                    },
                    {
                        key: 'X-Frame-Options',
                        value: 'SAMEORIGIN',
                    },
                    {
                        key: 'Permissions-Policy',
                        value: 'camera=(), microphone=(), geolocation=()',
                    },
                    {
                        key: 'X-Content-Type-Options',
                        value: 'nosniff',
                    },
                    {
                        key: 'Referrer-Policy',
                        value: 'origin-when-cross-origin',
                    },
                    {
                        key: 'Content-Security-Policy',
                        value: csp,
                    },
                ],
            },
        ];
    },
};

module.exports = nextConfig;
