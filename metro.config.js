const { getDefaultConfig } = require('expo/metro-config');
const axios = require('axios');

const config = getDefaultConfig(__dirname);
const enhance = config.server.enhanceMiddleware;
const prefix = '/_dotapt/api';

config.server.enhanceMiddleware = (middleware, server) => {
    const next = enhance ? enhance(middleware, server) : middleware;
    return async (req, res, nextMiddleware) => {
        if (req.url !== prefix && !req.url?.startsWith(prefix + '/')) return next(req, res, nextMiddleware);
        const target = process.env.EXPO_PUBLIC_API_URL?.trim().replace(/\/+$/, '');
        if (!target || !/^https?:\/\//.test(target)) {
            res.writeHead(503, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ detail: 'Configure EXPO_PUBLIC_API_URL' }));
            return;
        }
        try {
            const upstream = await axios({
                url: target + req.url.slice(prefix.length),
                method: req.method,
                data: ['GET', 'HEAD'].includes(req.method) ? undefined : req,
                headers: {
                    Accept: 'application/json',
                    ...(req.headers['content-type'] ? { 'Content-Type': req.headers['content-type'] } : {}),
                    ...(req.headers.authorization ? { Authorization: req.headers.authorization } : {}),
                },
                timeout: 20000,
                responseType: 'stream',
                validateStatus: () => true,
                maxRedirects: 0,
                ...(process.env.DOTAPT_DEV_HTTP_PROXY
                    ? {
                          proxy: (() => {
                              const proxy = new URL(process.env.DOTAPT_DEV_HTTP_PROXY);
                              return {
                                  protocol: proxy.protocol.replace(':', ''),
                                  host: proxy.hostname,
                                  port: Number(proxy.port),
                              };
                          })(),
                      }
                    : {}),
            });
            res.writeHead(upstream.status, {
                'Content-Type': upstream.headers['content-type'] ?? 'application/json',
                'Cache-Control': 'no-store',
            });
            upstream.data.on('error', () => res.destroy());
            upstream.data.pipe(res);
        } catch {
            if (!res.headersSent) res.writeHead(502, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ detail: 'Backend connection failed' }));
        }
    };
};
module.exports = config;
