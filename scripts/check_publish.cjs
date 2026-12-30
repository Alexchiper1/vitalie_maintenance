// Validate generated hosting rules and ensure the deployment contains public assets only.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const output = path.join(root, 'dist');
const rules = fs.readFileSync(path.join(output, '_redirects'), 'utf8').trim().split('\n').map(line => line.split(/\s+/));
const docs = ['painting-tender-brief.pdf', 'vitalie-painting-profile.pdf'];
assert.deepEqual(fs.readdirSync(path.join(output,'output/pdf')).sort(), docs);
for (const name of docs) {
  const relative = path.join('output/pdf', name);
  assert(fs.readFileSync(path.join(output, relative)).equals(fs.readFileSync(path.join(root, relative))));
}
const sources = new Set();
for (const [from,to,status] of rules) {
  assert(!sources.has(from), `Duplicate redirect source: ${from}`);
  sources.add(from);
  assert.equal(status, '301!');
  assert.notEqual(from,to);
  assert(fs.existsSync(path.join(output, to === '/' ? 'index.html' : to.slice(1))), `Missing redirect target: ${to}`);
}
for (const [,to] of rules) assert(!sources.has(to), `Redirect chain or loop to ${to}`);
for (const name of ['.git','.agents','scripts','README.md','netlify.toml']) {
  assert(!fs.existsSync(path.join(output,name)), `Private/development file in output: ${name}`);
}
for (const name of fs.readdirSync(root).filter(name => name.endsWith('.html'))) {
  assert(fs.existsSync(path.join(output,name)), `Missing page: ${name}`);
  const html = fs.readFileSync(path.join(output,name), 'utf8');
  const sheet = name === "renovation-estimator.html" ? "estimator" : "modern";
  assert(html.includes('href="css/'+sheet+'.css?v=') && /href="css\/(modern|estimator)\.css\?v=[a-f0-9]{12}"/.test(html), `Missing versioned stylesheet: ${name}`);
  if(name !== 'index.html') assert(sources.has('/'+name.slice(0,-5)), `Missing clean URL redirect: ${name}`);
}
assert(fs.readFileSync(path.join(output,'robots.txt'),'utf8').includes('User-agent: OAI-SearchBot'));
console.log(`PASS: ${rules.length} permanent redirects; no chains/loops; public-only deployment; all pages included.`);
