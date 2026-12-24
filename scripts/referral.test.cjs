const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const script = fs.readFileSync('Js/script.js','utf8');
function visit(query, previous='') {
  const link={href:'https://vitaliemaintenance.ie/contact.html?service=bathroom'};
  const input={value:'',addEventListener(){}};
  const fields={enquirySource:{value:previous},projectType:{...input,options:[]},message:input,phone:input,email:input};
  const document={querySelectorAll:s=>s.includes('href^="contact.html')?[link]:[],querySelector:()=>null,
    getElementById:id=>fields[id],createElement:()=>({}),addEventListener(){}};
  vm.runInNewContext(script,{document,location:new URL('https://vitaliemaintenance.ie/contact.html?'+query),
    window:{addEventListener(){}},URL,URLSearchParams});
  return [fields.enquirySource.value,new URL(link.href).search];
}
test('Preserve service and carry only recognised referral labels',()=>{
  assert.deepEqual(visit('utm_source=YouTube&utm_campaign=private'),['YouTube','?service=bathroom&utm_source=youtube']);
  assert.deepEqual(visit('utm_source=arbitrary'),['','?service=bathroom']);
  assert.equal(visit('utm_source=gbp')[0],'Google Maps');
  assert.equal(visit('utm_source=instagram','Facebook')[0],'Facebook');
  assert.equal(visit('utm_source=instagram&source=profile')[0],'Painting contractor profile');
});
