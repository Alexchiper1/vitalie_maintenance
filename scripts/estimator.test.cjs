const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const source = fs.readFileSync('Js/estimator.js', 'utf8');
const {calculate, quote, newRoom, change, estimateRecord, extensionBudget} = vm.runInNewContext(source.slice(0,source.indexOf('function render()')) + '\n;({calculate, quote, newRoom, change, estimateRecord, extensionBudget})');
test('Estimate submissions exclude free text and keep individual reviews separate', () => {
  const kitchen = {...newRoom(1), mode:0, tier:1, exact:'10', fit:['Cabinets','Worktop'], remove:'No', changes:'Neither'};
  const extension = {...newRoom(5),mode:0,tier:1,size:'Not sure',use:'Kitchen',plans:'Yes'};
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
  assert.deepEqual([...quote(d).separate],[]);
  assert.equal(estimateRecord([d]).guide,'€9,000 – €11,000');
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
  assert.equal(extensionBudget(20).guide,'€46,000 – €60,000');
  assert.equal(extensionBudget(30).guide,'€69,000 – €90,000');
  assert.equal(extensionBudget(40).guide,'€92,000 – €120,000');
});

test('Project allowances include supply and fitting once across the plan',()=>{
 const extension={...newRoom(5),mode:0,tier:1,size:'Medium',use:'Kitchen',plans:'Yes'};
 const stairs={...newRoom(7),mode:0,tier:1,exact:'2',use:'Drawers',note:'Personal detail'};
 const record=estimateRecord([extension,stairs]);
 assert.equal(record.guide,'€70,600 – €92,600 (priced work only)');
 assert.match(record.scope,/Size: 2 m\n/);
 assert.doesNotMatch(record.scope,/Personal detail|Materials: excluded/);
 assert.equal(quote({...extension,exact:'20.5'}).total,undefined);
 assert.ok(estimateRecord([newRoom(9)]).error);
});
test('Shed, sauna, gym, conversions and furniture depend on the chosen scope',()=>{
 const job=(i,use,purpose,exact)=>quote({...newRoom(i),mode:0,tier:1,size:'Medium',use,purpose:[purpose],exact:exact||''});
 const shed=purpose=>job(6,'New shed',purpose);
 assert.ok(shed('Gym').total[0]>shed('Office').total[0]);
 assert.ok(shed('Sauna').total[0]>shed('Storage').total[0]);
 assert.ok(job(6,'Convert a shed','Gym').total[0]<shed('Gym').total[0]);
 assert.ok(job(6,'New shed','Sauna','11').reason);
 assert.ok(job(6,'Repair a shed','Storage').reason);
 assert.ok(job(9,'Attic').total[0]>job(9,'Garage').total[0]);
 assert.ok(job(8,'Wardrobes').total[0]>job(8,'Shelving').total[0]);
 assert.ok(job(8,'TV unit',null,'5').reason);
 assert.ok(job(7,'A mix').total);
});

test('New project material choices survive review, including mixed supply plans',()=>{
 for(const [i,use] of [[5,'Living room'],[6,'New shed'],[6,'Convert a shed'],[7,'Drawers'],[8,'Wardrobes'],[9,'Attic'],[9,'Garage']]){
  const d={...newRoom(i),use,plans:'Yes',purpose:['Gym','Sauna'],size:'Medium'};
  assert.ok(estimateRecord([d]).error);
  assert.ok(estimateRecord([{...d,mode:0}]).error);
  const own={...d,mode:1},lab=quote(own);
  assert.match(estimateRecord([own]).scope,/Materials: excluded/);
  assert.deepEqual(quote({...d,mode:2}).total,lab.total);
  let last=0;
  for(let tier=0;tier<4;tier++){
   const supplied={...d,mode:0,tier},r=quote(supplied);
   assert.deepEqual(r.l,lab.total);
   assert.ok(r.a[0]>last);
   last=r.a[0];
   for(let k=0;k<2;k++)assert.equal(r.total[k],r.l[k]+r.a[k]);
   const record=estimateRecord([supplied,own]);
   assert.match(record.scope,/Materials: VML supplies/);
   assert.match(record.scope,/Materials: I’ll supply/);
   assert.ok(record.guide.startsWith('€'+(r.total[0]+lab.total[0]).toLocaleString('en-IE')));
  }
 }
});
test('One shed shell for gym and sauna, with a layout check for tight spaces',()=>{
 const d={...newRoom(6),use:'New shed',size:'Large',mode:0,tier:1};
 change(d,'purpose',2);
 const gym=quote(d);
 change(d,'purpose',3);
 assert.match(estimateRecord([d]).scope,/Gym, Sauna/);
 assert.equal(quote(d).total[0]-gym.total[0],4050);
 assert.equal(quote({...d,mode:1}).total[0]-gym.l[0],850);
 assert.ok(quote({...d,exact:'8'}).reason);
 change(d,'purpose',6);
 assert.equal(d.purpose.join(),'Not sure');
 assert.ok(quote(d).reason);
 change(d,'purpose',1);
 assert.equal(d.purpose.join(),'Office');
});
test('Automatic saves debounce edits, exclude personal fields and share manual deduplication', async()=>{
 const requests=[], timers=new Map();
 let id=0;
 const els={sendPlan:{elements:{'bot-field':{value:''}}},sendStatus:{},sendEstimate:{}};
 const ctx={
  document:{getElementById:k=>els[k]}, location:{protocol:'https:'},
  URLSearchParams,AbortController,
  setTimeout:(fn,delay)=>{timers.set(++id,{fn,delay});return id},
  clearTimeout:k=>timers.delete(k),
  fetch:async(url,opts)=>{requests.push(opts);return {ok:true}}
 };
 const api=vm.runInNewContext(source.slice(0,source.indexOf('function render()'))+
  '\n;({rooms,queueEstimate,syncSend,flushEstimate,submitEstimate})',ctx);
 const refresh=()=>api.queueEstimate(api.syncSend());
 const kitchen={...newRoom(1),exact:'11',fit:['Cabinets','Worktop'],remove:'Yes',changes:'Neither',note:'private',town:'private',email:'private'};
 api.rooms.push(kitchen);
 refresh();
 assert.equal(timers.size,0);
 kitchen.mode=1;
 refresh();
 kitchen.exact='12';
 refresh();
 assert.equal(timers.size,1);
 assert.equal(requests.length,0);
 const wait=[...timers.values()][0];
 assert.equal(wait.delay,5000);
 wait.fn();
 api.flushEstimate();
 const manual=()=>api.submitEstimate({preventDefault(){},currentTarget:els.sendPlan});
 await manual();
 assert.equal(requests.length,1);
 const first=requests[0];
 assert.equal(first.keepalive,true);
 assert.equal(first.credentials,'omit');
 assert.equal(first.referrerPolicy,'no-referrer');
 assert.equal(first.body.get('form-name'),'estimates');
 assert.deepEqual([...first.body.keys()].sort(),['bot-field','form-name','guide','project','scope']);
 assert.match(first.body.get('scope'),/Size: 12 units/);
 assert.doesNotMatch(first.body.toString(),/private/);
 kitchen.note='new private note';
 refresh();
 assert.equal(timers.size,0);
 kitchen.mode=0;kitchen.tier=1;
 refresh();
 api.flushEstimate();
 assert.equal(requests.length,2);
 assert.match(requests[1].body.get('scope'),/VML supplies/);
 kitchen.exact='99999999';
 refresh();api.flushEstimate();
 assert.equal(requests.length,2);
 kitchen.exact='15';refresh();
 await manual();api.flushEstimate();
 assert.equal(requests.length,3);
 assert.match(requests[2].body.get('scope'),/Manually saved estimate/);
});
