// Prepare only public website assets for Netlify; no dependencies required.
const fs = require('node:fs');
const { createHash } = require('node:crypto');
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
// Only publish approved, blank contractor documents.
fs.mkdirSync(path.join(output, 'output/pdf'), { recursive: true });
for (const name of ['vitalie-painting-profile.pdf', 'painting-tender-brief.pdf']) {
  fs.copyFileSync(path.join(root, 'output/pdf', name), path.join(output, 'output/pdf', name));
}
// A new stylesheet or script must not be paired with a cached previous version.
const versions = new Map();
for (const name of fs.readdirSync(output).filter(name => name.endsWith('.html'))) {
  const page = path.join(output, name);
  const html = fs.readFileSync(page, 'utf8');
  const versioned = html.replace(/(href|src)="((?:css|Js)\/[\w.-]+\.(?:css|js))"/g, (_, attr, asset) => {
    if (!versions.has(asset)) {
      const bytes = fs.readFileSync(path.join(output, asset));
      versions.set(asset, createHash('sha256').update(bytes).digest('hex').slice(0, 12));
    }
    return `${attr}="${asset}?v=${versions.get(asset)}"`;
  });
  fs.writeFileSync(page, versioned);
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
