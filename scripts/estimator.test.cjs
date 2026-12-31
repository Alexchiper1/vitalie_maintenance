const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const source = fs.readFileSync('Js/estimator.js', 'utf8');
const {calculate, quote, newRoom, change, estimateRecord, extensionBudget} = vm.runInNewContext(source.slice(0,source.indexOf('function render()')) + '\n;({calculate, quote, newRoom, change, estimateRecord, extensionBudget})');
test('Estimate submissions exclude free text and keep individual reviews separate', () => {
  const kitchen = {...newRoom(1), mode:0, tier:1, exact:'10', fit:['Cabinets','Worktop'], remove:'No', changes:'Neither'};
  const extension = {...newRoom(5),use:'Kitchen',plans:'Yes'};
  const record=estimateRecord([kitchen,extension]);
  assert.equal(record.guide,'€5,900 – €9,600 (priced work only)');
  assert.match(record.scope,/Individual quote required/);
  assert.deepEqual(Object.keys(record),['project','guide','scope']);
  const withPrivateFields={...kitchen,note:'Test name',town:'Town',email:'test@example.invalid',more:['Private'],fit:[...kitchen.fit,'Personal']};
  assert.deepEqual(estimateRecord([withPrivateFields,extension]),record);
  assert.ok(estimateRecord([newRoom(0)]).error);
  assert.ok(estimateRecord([{...kitchen,exact:'2.5'}]).error);
  assert.equal(estimateRecord([kitchen,kitchen]).guide,'€11,800 – €19,200');
  assert.equal(estimateRecord([extension]).guide,'Individual quote required');
});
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
  const d={...newRoom(0),mode:0,tier:1,fit:['Shower','Sink','Toilet'],size:'Medium',remove:'Yes',tile:'Yes'};
  assert.ok(quote(d).separate.includes('Rubbish disposal'));
  assert.ok(quote({...d,tile:'No'}).reason);
  assert.ok(quote({...d,more:['Move pipes']}).total[0]>quote(d).total[0]);
  change(d,'fit',6);
  assert.equal(d.fit.join(),'Not sure');
  assert.ok(quote(d).reason);
});
test('Painting retains every surface but prices only the interior wall area', () => {
  const d={...newRoom(2),size:'Medium',prep:'No',mode:0,tier:1};
  change(d,'surface',2);
  assert.ok(quote(d).reason);
  change(d,'surface',0);
  change(d,'surface',1);
  assert.deepEqual([...quote(d).total],[540,870]);
  assert.deepEqual([...quote(d).separate],['Outside','Ceilings']);
  const record=estimateRecord([d]);
  assert.match(record.scope,/Walls, Ceilings, Outside/);
  assert.match(record.guide,/priced work only/);
  change(d,'surface',0);
  assert.ok(quote(d).reason);
});
test('Materials need an explicit supply choice and VML supply requires a finish', () => {
  const k={...newRoom(1),exact:'10',fit:['Cabinets','Worktop'],remove:'No',changes:'Neither'};
  assert.ok(estimateRecord([k]).error);
  assert.ok(quote(k).reason);
  assert.ok(quote({...k,mode:0}).reason);
  assert.deepEqual([...quote({...k,mode:0,tier:1}).total],[5900,9600]);
  for(const mode of [1,2])assert.deepEqual([...quote({...k,mode}).total],[1800,2800]);
});

test('Dublin extension range and limits',()=>{
  for(const area of [0,19,20.5,41,NaN,Infinity]) assert.equal(extensionBudget(area),null);
  assert.equal(extensionBudget(20).guide,'€54,000 – €68,000');
  assert.equal(extensionBudget(30).guide,'€81,000 – €102,000');
  assert.equal(extensionBudget(40).guide,'€108,000 – €136,000');
});
