import fs from 'node:fs';
import path from 'node:path';

fs.mkdirSync('dist', { recursive: true });
fs.copyFileSync('src/plugin.json', path.join('dist', 'plugin.json'));
console.log('Build metadata copied to dist/plugin.json');