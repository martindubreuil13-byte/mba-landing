import type { NextConfig } from "next";
import { NOINDEX_DIRECTIVE, deploymentEnv, isProductionDeployment } from "./app/lib/deployment";

const nextConfig: NextConfig = {
  // OAuth authorization codes arrive in the callback query; never put them in development request logs.
  logging: { incomingRequests: { ignore: [/^\/api\/admin\/scheduling\/google\/callback(?:\?|$)/] } },
  // Baked into the browser bundle at build time so client code (the admin login's Supabase client) can fail closed too.
  env: { NEXT_PUBLIC_DEPLOYMENT_ENV: deploymentEnv() },
  async rewrites() {
    return [{ source: "/sitemap.xml", destination: "/api/sitemap" }];
  },
  async redirects() {
    return [
      {
        source: "/qualify",
        destination: "/lets-talk",
        permanent: true,
      },
      // Legacy contact page (WhatsApp / email / a Calendly link to a different account): /lets-talk is the one contact route.
      {
        source: "/contact",
        destination: "/lets-talk",
        permanent: true,
      },
      // Before 04.04-C every resource page pointed at /resources/<slug>/opengraph-image (a generic card for all of them).
      // Links already shared still carry that address, so it forwards to the resource's own share image. The image is
      // made in one place only, /resources/[slug]/og, which answers 404 for anything that is not a published resource.
      {
        source: "/resources/:slug/opengraph-image",
        destination: "/resources/:slug/og",
        permanent: true,
      },
      // /work is now the single destination for all eight programs; /work-with-me carried outdated definitions and prices.
      {
        source: "/work-with-me",
        destination: "/work",
        permanent: true,
      },
    ];
  },
  // Every non-production deployment (Vercel preview, local) tells crawlers to stay out, on every route,
  // including API routes and the admin. Production sends no such header. This does not rely on Vercel's default.
  async headers() {
    if (isProductionDeployment()) return [];
    return [{ source: "/:path*", headers: [{ key: "X-Robots-Tag", value: NOINDEX_DIRECTIVE }] }];
  },
};

export default nextConfig;
