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

test('WhatsApp drafts preserve selected work across mobile and desktop links and clear on reset',()=>{
  for (const page of ['bathroom-renovation','kitchen-renovation','painting-decorating','tiling']) {
    const html = fs.readFileSync(page+'-dublin.html','utf8');
    const chats = [...html.matchAll(/href="(https:\/\/wa\.me\/353857301768\?text=[^"]+)"/g)].map(m=>({href:m[1]}));
    assert.ok(chats.length>=2);
    let change, work=[];
    const form={elements:{service:{value:page.split('-')[0]}},addEventListener(e,cb){if(e==='change')change=cb}};
    const document={querySelector:s=>s==='.work-plan form'?form:null,
      querySelectorAll:s=>s.includes('wa.me')?chats:[],getElementById:()=>null,
      createElement:()=>({}),addEventListener(){}};
    class FormData extends URLSearchParams {constructor(){super(work.map(v=>['work',v]))}}
    vm.runInNewContext(script,{document,location:new URL('https://vitaliemaintenance.ie/?utm_content=private'),
      window:{addEventListener(){}},URL,URLSearchParams,FormData});
    const messages=()=>chats.map(c=>new URL(c.href).searchParams.get('text'));
    const original=messages();
    work=['Walls & floors','Remove old tiles'];
    change();change();
    for(const text of messages()){
      assert.match(text,/Town or area/);
      assert.match(text,/Work requested: Walls & floors, Remove old tiles/);
      assert.equal(text.match(/Work requested/g).length,1);
      assert.ok(!text.includes('private'));
    }
    work=[];change();
    assert.deepEqual(messages(),original);
  }
});
