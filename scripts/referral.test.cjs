const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const script = fs.readFileSync('Js/script.js','utf8');
function visit(query, previous='') {
  const link={href:'https://vitaliemaintenance.ie/contact.html?service=bathroom'};
  const input={value:'',addEventListener(){}};
  const fields={enquirySource:{value:previous},projectType:{...input,options:[]},message:input,phone:input,email:input};
  const document={querySelectorAll:s=>s.includes('href$=".html')?[link]:[],querySelector:()=>null,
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

test('Maps attribution survives browsing and dynamic quote links without leaking campaign data',()=>{
  const ctx={document:{querySelectorAll:()=>[],querySelector:()=>null,getElementById:()=>null,
    createElement:()=>({}),addEventListener(){}},location:new URL('https://vitaliemaintenance.ie/?utm_source=gbp&utm_content=private'),
    window:{addEventListener(){}},URL,URLSearchParams};
  vm.runInNewContext(script,ctx);
  const next=ctx.withReferral;
  assert.equal(next('ourwork.html#painting'),'https://vitaliemaintenance.ie/ourwork.html?utm_source=gbp#painting');
  assert.equal(next('contact.html?service=site&work=Doors'),'https://vitaliemaintenance.ie/contact.html?service=site&work=Doors&utm_source=gbp');
  for(const href of ['https://example.org/contact.html','mailto:office@example.org','output/pdf/painting-tender-brief.pdf','contact.html?source=profile','contact.html?utm_source=linkedin'])assert.equal(next(href),href);
});
