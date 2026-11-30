// Prepare only public website assets for Netlify; no dependencies required.
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const output = path.resolve(root, 'dist');
if (path.dirname(output) !== root || path.basename(output) !== 'dist') {
  throw new Error('Build output must stay inside the workspace dist directory.');
}
fs.rmSync(output, { recursive: true, force: true });
fs.mkdirSync(output);
for (const name of fs.readdirSync(root)) {
  if (/\.(html|ico|png|svg|webmanifest)$/.test(name) || ['robots.txt', 'sitemap.xml'].includes(name)) {
    if (fs.statSync(path.join(root, name)).isFile()) fs.copyFileSync(path.join(root, name), path.join(output, name));
  }
}
for (const directory of ['css', 'Js', 'images', 'data']) {
  fs.cpSync(path.join(root, directory), path.join(output, directory), { recursive: true });
}
console.log('Netlify publish directory: ' + output);
