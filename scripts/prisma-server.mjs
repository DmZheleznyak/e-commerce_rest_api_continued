import http from 'node:http';
import app from '../app.js';

const port = Number(process.env.PORT || 3000);
const internalPort = 3001;

app.listen(internalPort, '127.0.0.1');

if (typeof globalThis.Bun !== 'undefined') {
    globalThis.Bun.serve({
        hostname: '0.0.0.0',
        port,
        async fetch(request) {
            const url = new URL(request.url);
            const target = `http://127.0.0.1:${internalPort}${url.pathname}${url.search}`;
            const response = await fetch(target, {
                method: request.method,
                headers: request.headers,
                body: request.method === 'GET' || request.method === 'HEAD' ? undefined : await request.arrayBuffer(),
                redirect: 'manual',
            });
            return new Response(response.body, {
                status: response.status,
                statusText: response.statusText,
                headers: response.headers,
            });
        },
    });
} else {
    const proxy = http.createServer((request, response) => {
        const target = http.request({
            hostname: '127.0.0.1',
            port: internalPort,
            path: request.url,
            method: request.method,
            headers: request.headers,
        }, (upstream) => {
            response.writeHead(upstream.statusCode || 502, upstream.headers);
            upstream.pipe(response);
        });
        target.on('error', () => response.writeHead(502).end());
        request.pipe(target);
    });
    proxy.listen(port, '0.0.0.0');
}
