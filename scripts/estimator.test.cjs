const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const source = fs.readFileSync('Js/estimator.js', 'utf8');
const {calculate, quote, newRoom, change} = vm.runInNewContext(source.slice(0,source.indexOf('function render()')) + '\n;({calculate, quote, newRoom, change})');
test('Standard guide ranges for five reference jobs', () => {
  for (const [i,q,extras,lo,hi] of [[0,5,[0],9000,11000],[1,10,[],5900,9600],[2,60,[],540,870],[3,15,[],1200,1875],[4,50,[],2150,3400]]) {
    assert.deepEqual([...calculate(i,q,extras,0,1).total],[lo,hi]);
  }
});
test('Invalid and unmeasured jobs do not get estimates', () => {
  for(let i=0;i<12;i++) assert.ok(quote(newRoom(i)).reason);
  for(let i=0;i<5;i++) for (const q of [0,-1,Infinity,NaN,1.11,99999]) assert.ok(!calculate(i,q,[],0,1).total);
  assert.ok(calculate(1,10.5,[],0,1).invalid);
  assert.ok(calculate(0,10,[],0,1).manual);
});
test('Finishes affect materials only. Unknown or self supply excludes materials.', () => {
  for(const [i,q] of [[0,5],[1,10],[2,60],[3,15],[4,50]]) {
    const base=calculate(i,q,[],0,0);
    for(const mode of [0,1,2]) for(const tier of [0,1,2,3]) {
      const r=calculate(i,q,[],mode,tier);
      assert.deepEqual(r.l,base.l);
      if(mode) assert.equal(r.a,null);
      for(const k of [0,1]) assert.equal(r.total[k], r.l[k]+(r.a?.[k]||0));
      if(!mode && tier) assert.ok(r.a[0]>calculate(i,q,[],mode,tier-1).a[0]);
    }
  }
});
test('Partial bathrooms and extras stay outside the complete bathroom figure', () => {
  const d={...newRoom(0),fit:['Shower','Sink','Toilet'],size:'Medium',remove:'Yes',tile:'Yes'};
  assert.ok(quote(d).separate.includes('Rubbish disposal'));
  assert.ok(quote({...d,tile:'No'}).reason);
  assert.ok(quote({...d,more:['Move pipes']}).total[0]>quote(d).total[0]);
  change(d,'fit',6);
  assert.equal(d.fit.join(),'Not sure');
  assert.ok(quote(d).reason);
});
