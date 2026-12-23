import http from 'node:http';
import app from '../app.js';
import databaseInitializer from '../db/init.js';
import eCommerceRestApiService from '../service.mjs';

const port = eCommerceRestApiService.port();
const internalPort = 3001;
const { initializeDatabase } = databaseInitializer;

const startServers = async () => {
    await initializeDatabase();

    const appServer = app.listen(internalPort, '127.0.0.1');
    await new Promise((resolve, reject) => {
        appServer.once('listening', resolve);
        appServer.once('error', reject);
    });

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
        return;
    }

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
        target.on('error', (error) => {
            console.error('Prisma HTTP proxy upstream error:', error);
            if (response.headersSent) {
                response.destroy(error);
                return;
            }
            response.writeHead(502).end();
        });
        request.pipe(target);
    });
    proxy.on('error', (error) => {
        console.error('Failed to start the Prisma HTTP proxy:', error);
        process.exit(1);
    });
    proxy.listen(port, '0.0.0.0');
};

startServers().catch((error) => {
    console.error('Failed to start Prisma HTTP servers:', error);
    process.exit(1);
});
