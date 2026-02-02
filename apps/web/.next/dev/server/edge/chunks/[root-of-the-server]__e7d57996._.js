(globalThis.TURBOPACK || (globalThis.TURBOPACK = [])).push(["chunks/[root-of-the-server]__e7d57996._.js",
"[externals]/node:buffer [external] (node:buffer, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("node:buffer", () => require("node:buffer"));

module.exports = mod;
}),
"[externals]/node:async_hooks [external] (node:async_hooks, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("node:async_hooks", () => require("node:async_hooks"));

module.exports = mod;
}),
"[project]/apps/web/src/lib/rate-limit.ts [middleware-edge] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "rateLimit",
    ()=>rateLimit
]);
const trackers = new Map();
function cleanupTrackers() {
    const now = Date.now();
    for (const [key, value] of trackers.entries()){
        if (value.expiry < now) {
            trackers.delete(key);
        }
    }
}
// Cleanup every minute
if (typeof setInterval !== 'undefined') {
    setInterval(cleanupTrackers, 60000);
}
async function rateLimit(ip, config = {
    limit: 10,
    windowMs: 10000
}) {
    const now = Date.now();
    const record = trackers.get(ip);
    if (!record || record.expiry < now) {
        trackers.set(ip, {
            count: 1,
            expiry: now + config.windowMs
        });
        return {
            success: true,
            limit: config.limit,
            remaining: config.limit - 1,
            reset: now + config.windowMs
        };
    }
    if (record.count >= config.limit) {
        return {
            success: false,
            limit: config.limit,
            remaining: 0,
            reset: record.expiry
        };
    }
    record.count++;
    return {
        success: true,
        limit: config.limit,
        remaining: config.limit - record.count,
        reset: record.expiry
    };
}
}),
"[project]/apps/web/src/middleware.ts [middleware-edge] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "config",
    ()=>config,
    "default",
    ()=>__TURBOPACK__default__export__
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$clerk$2f$nextjs$2f$dist$2f$esm$2f$server$2f$clerkMiddleware$2e$js__$5b$middleware$2d$edge$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/@clerk/nextjs/dist/esm/server/clerkMiddleware.js [middleware-edge] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$clerk$2f$nextjs$2f$dist$2f$esm$2f$server$2f$routeMatcher$2e$js__$5b$middleware$2d$edge$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/@clerk/nextjs/dist/esm/server/routeMatcher.js [middleware-edge] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$esm$2f$api$2f$server$2e$js__$5b$middleware$2d$edge$5d$__$28$ecmascript$29$__$3c$locals$3e$__ = __turbopack_context__.i("[project]/node_modules/next/dist/esm/api/server.js [middleware-edge] (ecmascript) <locals>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$esm$2f$server$2f$web$2f$exports$2f$index$2e$js__$5b$middleware$2d$edge$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/esm/server/web/exports/index.js [middleware-edge] (ecmascript)");
// Rate limit config
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$src$2f$lib$2f$rate$2d$limit$2e$ts__$5b$middleware$2d$edge$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/web/src/lib/rate-limit.ts [middleware-edge] (ecmascript)");
;
;
// Define protected routes if needed (e.g., /dashboard)
const isProtectedRoute = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$clerk$2f$nextjs$2f$dist$2f$esm$2f$server$2f$routeMatcher$2e$js__$5b$middleware$2d$edge$5d$__$28$ecmascript$29$__["createRouteMatcher"])([
    '/dashboard(.*)',
    '/api/upload(.*)'
]);
;
// Define api/auth routes that need protection
const isApiRoute = (path)=>path.startsWith('/api') || path.startsWith('/trpc');
const __TURBOPACK__default__export__ = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$clerk$2f$nextjs$2f$dist$2f$esm$2f$server$2f$clerkMiddleware$2e$js__$5b$middleware$2d$edge$5d$__$28$ecmascript$29$__["clerkMiddleware"])(async (auth, req)=>{
    if (isProtectedRoute(req)) {
        await auth.protect();
    }
    const url = req.nextUrl;
    const hostname = req.headers.get('host');
    const ip = req.headers.get('x-forwarded-for') || '127.0.0.1';
    // Apply Rate Limiting to API routes
    if (isApiRoute(url.pathname)) {
        const { success, limit, reset, remaining } = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$src$2f$lib$2f$rate$2d$limit$2e$ts__$5b$middleware$2d$edge$5d$__$28$ecmascript$29$__["rateLimit"])(ip, {
            limit: 10,
            windowMs: 10000
        });
        if (!success) {
            return new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$esm$2f$server$2f$web$2f$exports$2f$index$2e$js__$5b$middleware$2d$edge$5d$__$28$ecmascript$29$__["NextResponse"]('Too Many Requests', {
                status: 429,
                headers: {
                    'X-RateLimit-Limit': limit.toString(),
                    'X-RateLimit-Remaining': remaining.toString(),
                    'X-RateLimit-Reset': reset.toString()
                }
            });
        }
    }
    const searchParams = req.nextUrl.searchParams.toString();
    // Generic helper to get the path (e.g. /about)
    const path = `${url.pathname}${searchParams.length > 0 ? `?${searchParams}` : ''}`;
    // 1. Differentiate between "app" domain, "marketing" domain, and "tenant" domains.
    // We use env vars to know what the root domain is (e.g. "localhost:3000" or "saas.com")
    const rootDomain = ("TURBOPACK compile-time value", "localhost:3000") || 'localhost:3000';
    const appDomain = `app.${rootDomain}` // e.g. app.saas.com
    ;
    // Normalize hostname (remove port for simple checks checks, but keep it for localhost typically)
    // Logic: if hostname == rootDomain -> marketing
    // if hostname == appDomain -> dashboard
    // else -> tenant
    // Marketing Site is handled automatically by Next.js Route Groups if we don't rewrite.
    // We only need to handle the App Dashboard and Tenant domains.
    if (hostname === appDomain) {
        // App Dashboard
        // Rewrite to `/dashboard${path}`
        return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$esm$2f$server$2f$web$2f$exports$2f$index$2e$js__$5b$middleware$2d$edge$5d$__$28$ecmascript$29$__["NextResponse"].rewrite(new URL(`/dashboard${path === '/' ? '' : path}`, req.url));
    }
    // Tenant / Custom Domain
    // e.g. "acme.localhost:3000" or "myblog.com"
    // We verify if it is a subdomain of root or a custom domain.
    // For simplicity, we stick to treating everything else as a "site".
    // Rewrite to `/sites/[domain]${path}`
    return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$esm$2f$server$2f$web$2f$exports$2f$index$2e$js__$5b$middleware$2d$edge$5d$__$28$ecmascript$29$__["NextResponse"].rewrite(new URL(`/sites/${hostname}${path}`, req.url));
});
const config = {
    matcher: [
        // Skip Next.js internals and all static files, unless found in search params
        '/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)',
        // Always run for API routes
        '/(api|trpc)(.*)'
    ]
};
}),
]);

//# sourceMappingURL=%5Broot-of-the-server%5D__e7d57996._.js.map