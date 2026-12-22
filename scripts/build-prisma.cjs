const fs = require('fs');
const path = require('path');
const esbuild = require('esbuild');

const root = path.resolve(__dirname, '..');
const dist = path.join(root, 'dist');
const frontendBuild = path.join(root, 'anchorope', 'build');
const swaggerDir = path.join(root, 'swagger');
const dbDir = path.join(root, 'db');

fs.rmSync(dist, { recursive: true, force: true });
fs.mkdirSync(dist, { recursive: true });

esbuild.buildSync({
    entryPoints: [path.join(root, 'scripts', 'prisma-server.mjs')],
    outfile: path.join(dist, 'index.js'),
    bundle: true,
    platform: 'node',
    target: 'node24',
    format: 'cjs',
    external: ['pg-native'],
});

fs.cpSync(frontendBuild, path.join(dist, 'anchorope', 'build'), { recursive: true });
fs.cpSync(swaggerDir, path.join(dist, 'swagger'), { recursive: true });
fs.cpSync(dbDir, path.join(dist, 'db'), { recursive: true });
