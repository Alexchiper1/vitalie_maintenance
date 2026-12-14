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
// Redirect duplicate URL variants to the canonical URLs in page metadata.
const redirects = ['/index.html / 301!', '/index / 301!', '/index/ / 301!'];
for (const name of fs.readdirSync(root).filter(name => name.endsWith('.html') && name !== 'index.html')) {
  const stem = name.slice(0, -5);
  redirects.push(`/${stem} /${name} 301!`, `/${stem}/ /${name} 301!`);
}
// Preserve incoming links to the former combined contractor page.
const previousContractor = '/construction-site-painting-tiling-dublin';
for (const suffix of ['', '/', '.html']) {
  redirects.push(previousContractor + suffix + ' /construction-site-painting-dublin.html 301!');
}
fs.writeFileSync(path.join(output, '_redirects'), redirects.join('\n') + '\n');
console.log('Netlify publish directory: ' + output);
