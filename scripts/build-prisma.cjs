const fs = require('fs');
const path = require('path');
const esbuild = require('esbuild');

const root = path.resolve(__dirname, '..');
const dist = path.join(root, 'dist');
const frontendBuild = path.join(root, 'anchorope', 'build');

fs.rmSync(dist, { recursive: true, force: true });
fs.mkdirSync(dist, { recursive: true });

esbuild.buildSync({
    entryPoints: [path.join(root, 'app.js')],
    outfile: path.join(dist, 'index.js'),
    bundle: true,
    platform: 'node',
    target: 'node24',
    format: 'cjs',
    external: ['pg-native'],
});

fs.cpSync(frontendBuild, path.join(dist, 'anchorope', 'build'), { recursive: true });
