import {test} from 'node:test';
import assert from 'node:assert/strict';
import handle from '../netlify/functions/contact-event.mjs';
function send(action, page, other={}) {
  return handle(new Request('https://vitaliemaintenance.ie/.netlify/functions/contact-event', {
    method:'POST',headers:{origin:'https://vitaliemaintenance.ie','x-vml-action':action,'x-vml-page':page,...other}
  }));
}
test('records only valid actions and pages and respects privacy signals', async t=>{
  const log = t.mock.method(console,'info',()=>{});
  for (const pair of [['call','index'],['whatsapp','renovations-dublin-15'],['quote','contact']]) {
    assert.equal((await send(...pair)).status,204);
  }
  assert.equal((await send('quote','thankyou')).status,400);
  assert.equal((await send('call','index?town=private')).status,400);
  assert.equal((await send('bad','index')).status,400);
  assert.equal((await send('call','index',{origin:'https://example.org'})).status,403);
  for (const h of ['dnt','sec-gpc']) assert.equal((await send('whatsapp','contact',{[h]:'1'})).status,204);
  assert.deepEqual(log.mock.calls.map(c=>c.arguments),[
    ['vml-contact','call','index'],['vml-contact','whatsapp','renovations-dublin-15'],['vml-contact','quote','contact']
  ]);
});
