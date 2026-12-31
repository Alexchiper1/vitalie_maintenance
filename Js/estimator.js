'use strict';
const $=id=>document.getElementById(id);
const jobs=[
['Bathroom','bathroom','Bathroom floor area','m²',5,9,0,0,0,[['Strip out existing bathroom',550,850,0,0],['Move plumbing points',1200,2300,300,700],['Specialist tile fitting',450,1100,0,0]],'One full refit with normal access, waterproofing, standard tiling, plumbing, fitting and basic electrical work. Use floor area. No structural repairs or wet rooms.'],
['Kitchen','kitchen','Kitchen units','units',10,20,0,0,0,[['Remove existing kitchen',400,850,0,0],['Relocate sink or appliance connections',450,1200,100,300],['Specialist worktop fitting',300,750,0,0]],'Count base, tall and wall units separately. Includes cabinet fitting and standard worktop installation. Excludes appliances, flooring, splashbacks, islands and new circuits.'],
['Painting','painting','Wall area to paint','m²',60,600,0,0,0,[['Extra filling and sanding',2,5,.5,1],['Third coat',2.5,4,1,1.5],['Difficult access or stairwell',0,0,0,0]],'Interior walls only, two coats and light preparation. Add wall widths × height, less doors and windows. Excludes ceilings, woodwork and plaster repairs.'],
['Tiling','tiling','Area to tile','m²',15,150,0,0,0,[['Remove old tiles',15,30,0,0],['Light surface levelling',8,16,6,12],['Large tiles or a patterned layout',15,30,0,0]],'Standard ceramic or porcelain on a dry, ready surface. Include walls and floors once. The supply allowance includes adhesive, grout and cutting waste. Waterproofing and tanking excluded.'],
['Flooring','flooring','Floor area','m²',30,200,0,0,0,[['Lift old laminate or carpet',6,12,0,0],['Light subfloor levelling',9,16,9,16],['Herringbone layout',0,0,0,0]],'Click flooring on a sound, level base. Include all rooms, using length × width. Supply includes normal cutting waste and basic accessories. No glue-down vinyl, stairs or damp repairs.'],
['Larger project','conversions-extensions','','',0,0,0,0,0,[],'Send plans if available, a few photos and a short description. We can manage the build and coordinate trades as main contractor.']];
const tiers=[['Essential','Practical everyday finishes'],['Standard','A wider choice of finishes'],['Premium','Upgraded fittings and finishes'],['Luxury & bespoke','Designer or custom finishes']];
const modes=['VML supplies','I’ll supply','Not sure yet'];
function calculate(i,q,extras,m,t,vinyl=false){
 if(i===5)return {manual:true};
 if(!Number.isFinite(q)||q<=0||(i===1?!Number.isInteger(q):Math.abs(q*10-Math.round(q*10))>1e-7))return {invalid:true};
 if(q>jobs[i][5]||q<[2,6,1,1,1][i]||(i===2&&extras.includes(2)))return {manual:true};
 let low,high,mat;
 const pair=(a,b)=>[q*a,q*b];
 if(i===0){
 const d=q<5?(q-5)*.19:(q-5)*.045;
 low=4400*(1+d);high=5350*(1+d);
 mat=[[2900,3700],[4050,4800],[6900,8300],[9800,16500]][t].map(x=>x*(1+d));
 }else if(i===1){
 low=600+120*q;high=900+190*q;
 mat=pair(...[[270,440],[410,680],[670,1020],[950,1650]][t]);
 }else if(i===2){
 low=Math.max(230,q*7);high=Math.max(340,q*11);
 mat=pair(...[[1.3,2],[2,3.5],[3.5,5],[5,8]][t]).map((v,k)=>Math.max(v,[35,60][k]));
 }else if(i===3){
 low=Math.max(280,q*40);high=Math.max(420,q*60);
 mat=pair(...[[25,40],[40,65],[65,100],[100,165]][t]);
 }else{
 const pattern=extras.includes(2);
 low=Math.max(220,q*(pattern?35:vinyl?22:18));high=Math.max(350,q*(pattern?65:vinyl?35:30));
 const rates=vinyl?[[28,37],[36,52],[52,72],[72,105]]:[[17,25],[25,38],[38,54],[54,78]];
 mat=pair(...rates[t]).map((x,k)=>x+(pattern?q*[7,15][k]:0));
 }
 for(const k of extras){
 const [,a,b,c,d]=jobs[i][9][k],n=i<2?1:q;
 low+=a*n;high+=b*n;mat[0]+=c*n;mat[1]+=d*n;
 }
 const round=([a,b])=>[Math.max(1,Math.floor(a/5)*5),Math.ceil(b/5)*5];
 const l=round([low,high]),a=m===0?round(mat):null;
 return {l,a,total:a?[l[0]+a[0],l[1]+a[1]]:l};
}
const money=n=>'€'+n.toLocaleString('en-IE'),band=r=>r.map(money).join(' – ');
const types=['Bathroom','Kitchen','Painting','Tiling only','Flooring only','Extension','Shed out the back','Under-stairs storage','Fitted furniture','Conversion','Home renovation','Other work'];
const icons=['M3 19V9L12 2l9 7v10H3M8 19v-7h8v7','M2 10h20M4 10V7l8-4 8 4v13H4zM10 20v-7h4v7','M2 5h5v5h5v5h5v5h5M3 10v10h14M8 13v7','M4 3h16v18H4zM12 3v18M9 10v3m6-3v3','M3 20V9l9-6 9 6v11H3M3 12h18M12 12v8','M3 21V10l9-8 9 8v11H3M7 21v-8h5v8m3-9h3v3h-3z','M12 4v16M4 12h16'];
const yes=['Yes','No','Not sure'];
const questions=[
[['size','How big is the bathroom?',['Small','Medium','Large','Not sure']],['remove','Do we need to remove the old bathroom?',yes],['fit','What would you like fitted?',['Shower','Bath','Sink','Toilet','Bidet','Electric mirror','Not sure'],true],['tile','Do you need tiling?',yes]],
[['size','How big is your kitchen?',['Small','Medium','Large','Not sure']],['remove','Remove the old kitchen?',yes],['fit','What do you need?',['Cabinets','Worktop','Sink','Island','Appliances','Not sure'],true],['changes','Moving the sink or changing the wiring?',['Plumbing','Wiring','Both','Neither','Not sure']]],
[['surface','What needs painting?',['Walls','Ceilings','Outside','Other'],true],['size','How much interior wall space?',['Small','Medium','Large','Not sure']],['prep','Do the walls need repairs?',yes]],
[['surface','Where do you need tiles?',['Floor','Walls','Both','Splashback','Outside']],['size','Roughly how much needs tiling?',['Small','Medium','Large','Not sure']],['remove','Remove old tiles?',yes]],
[['surface','Which flooring would you like?',['Laminate','Click vinyl','Wood','Other','Not sure']],['size','How big is the floor?',['Small','Medium','Large','Not sure']],['remove','Lift the old floor?',yes]],
[['use','What’s the extra space for?',['Kitchen','Living room','Bedroom','Other','Not sure']],['plans','Do you have plans?',yes]],
[['use','What do you need?',['New shed','Convert a shed','Repair a shed','Not sure']],['purpose','What will you use it for?',['Storage','Office','Gym','Other','Not sure']]],
[['use','What would you like under the stairs?',['Drawers','Cupboards','Shelves','A mix','Not sure']]],
[['use','What would you like built?',['Wardrobes','Shelving','TV unit','Other','Not sure']]],
[['use','What are you converting?',['Attic','Garage','Other','Not sure']]],
[['use','Which areas need work?',['Whole home','Kitchen','Bathroom','Bedrooms','Living areas','Other'],true]],
[['use','What do you need help with?',['Repairs','Plumbing','Carpentry','Other','Not sure']]]
];
const sizes=[[3,5,8],[8,12,17],[30,60,100],[5,15,30],[10,25,50]];
const unit=i=>i===1?'units':'m²';
const settings=[['Move pipes','New wiring','Take away rubbish'],['Take away rubbish','Splashback','Lighting'],['Third coat','Woodwork'],['Patterned tiles','Waterproofing','Take away rubbish'],['Herringbone','Levelling','Take away rubbish']];
const rooms=[];
let at=0;
const esc=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const newRoom=i=>({i,use:i===10?[]:undefined,surface:i===2?[]:undefined,fit:[],more:[],tier:null,mode:null,exact:'',note:''});
const title=(k,plan=rooms)=>types[plan[k].i]+' '+plan.slice(0,k+1).filter(r=>r.i===plan[k].i).length;

function invalidSize(d){
 if(d.exact==='')return false;
 const q=Number(d.exact);
 return !Number.isFinite(q)||q<=0||(d.i===1?!Number.isInteger(q):Math.abs(q*10-Math.round(q*10))>1e-7);
}
const materialHints = [
 'Material costs vary with your tiles, taps, sanitaryware and shower fittings.',
 'Material costs vary with cabinet finishes, worktops and handles. Appliances and islands are priced separately based on the models and sizes you choose.',
 'Material costs vary with the paint brand, colour and finish.',
 'Material costs vary with tile size, design, adhesive and grout.',
 'Material costs vary with the flooring, underlay, trims and finish.'
];
function materialPrompt(d) {
 if (!Number.isInteger(d.mode) || !modes[d.mode]) return 'Choose who will supply the materials.';
 if (d.mode === 0 && !tiers[d.tier]) return 'Choose a materials range.';
 return '';
}
function outsideGuide(d) {
 return d.i===2 && d.surface.length>0 && !d.surface.includes('Walls');
}
function quote(d){
 const {i,fit,more,mode,tier}=d;
 const review=reason=>({reason});
 if(i>=5)return review('This project needs an individual quote.');
 if(outsideGuide(d))return review('We can’t estimate these surfaces online. Request a quote so we can check the work and access.');
 const n=['Small','Medium','Large'].indexOf(d.size);
 const q=d.exact!==''?Number(d.exact):sizes[i][n];
 if(invalidSize(d))return review(i===1?'Enter a whole number of units or pick a room size.':'Enter a positive area with at most one decimal place or pick a room size.');
 if(questions[i].some(([k])=>k!=='size'&&(!d[k]||!d[k].length))||(!d.size&&!q))return review('Choose an answer for each question or tap Not sure.');
 if(materialPrompt(d))return review(materialPrompt(d));
 if(!q)return review('We can measure this for you.');
 const extras=[],separate=[];
 if(d.remove==='Yes')extras.push(0);
 if(d.remove==='Not sure')separate.push('Removal');
 if(i===0){
 if(d.tile!=='Yes'||!fit.includes('Sink')||!fit.includes('Toilet')||!(fit.includes('Shower')||fit.includes('Bath')))return review('We’ll price the selected fittings separately. The guide covers a full bathroom with tiling.');
 if(fit.includes('Shower')&&fit.includes('Bath'))separate.push('Second bathing fixture');
 separate.push(...fit.filter(f=>['Bidet','Electric mirror'].includes(f)));
 if(more.includes('Move pipes'))extras.push(1);
 if(more.includes('New wiring'))separate.push('New wiring');
 }
 if(i===1){
 if(!fit.includes('Cabinets')||!fit.includes('Worktop'))return review('We’ll price the individual items you chose.');
 if(['Both','Plumbing'].includes(d.changes))extras.push(1);
 if(['Both','Wiring'].includes(d.changes))separate.push('Wiring');
 if(d.changes==='Not sure')separate.push('Plumbing and wiring');
 separate.push(...fit.filter(f=>!['Cabinets','Worktop'].includes(f)),...more.filter(f=>f!=='Take away rubbish'));
 }
 if(i===2){
 separate.push(...d.surface.filter(v=>v!=='Walls'));
 if(d.prep==='Yes')extras.push(0);
 if(d.prep==='Not sure')separate.push('Repairs');
 if(more.includes('Third coat'))extras.push(1);
 if(more.includes('Woodwork'))separate.push('Woodwork');
 }
 if(i===3){
 if(d.surface==='Outside')return review('Outdoor tiling needs a site check.');
 if(more.includes('Patterned tiles'))extras.push(2);
 if(more.includes('Waterproofing'))separate.push('Waterproofing');
 }
 if(i===4){
 if(!['Laminate','Click vinyl'].includes(d.surface))return review('We’ll check the flooring and what’s underneath.');
 if(more.includes('Herringbone'))extras.push(2);
 if(more.includes('Levelling'))extras.push(1);
 if(d.remove==='Yes')separate.push('Extra cost if lifting tiles or glued flooring');
 }
 if(d.remove==='Yes'||more.includes('Take away rubbish'))separate.push('Rubbish disposal');
 if(mode===2)separate.push('Materials');
 if(mode===0&&tier===3)separate.push('Bespoke specification');
 if(d.note.trim())separate.push('Additional requests');
 // The calculator discards material allowances for labour-only guides.
 const price=calculate(i,q,extras,mode,mode===0?tier:1,d.surface==='Click vinyl');
 if(!price.l)return review('We’ll check the size and price this individually.');
 return {...price,q,separate};
}
function question(d,[k,label,options,multi]){
 return '<fieldset class="ask"><legend>'+label+(multi?' <small>Pick any</small>':'')+'</legend>'+(k==='size'&&d.i===1?'<p class="hint">Count each base, wall and tall cabinet as one unit.</p>':'')+'<div class="answers">'+options.map((v,j)=>{
 const selected=multi?d[k].includes(v):v===d[k];
 const hint=k==='size'&&j<3?'<span>~'+sizes[d.i][j]+' '+unit(d.i)+'</span>':'';
 return '<button data-choice="'+k+'" data-n="'+j+'" aria-pressed="'+selected+'">'+v+hint+'</button>'
 }).join('')+'</div></fieldset>';
}
function change(d,k,j){
 const spec=questions[d.i].find(x=>x[0]===k),v=spec[2][j];
 if(spec[3])d[k]=d[k].includes(v)?d[k].filter(x=>x!==v):v==='Not sure'?[v]:[...d[k].filter(x=>x!=='Not sure'),v];
 else d[k]=v;
 if(k==='size')d.exact='';
}
// Build the submission from the fixed choices. The enquiry text is private
// and is never read by this path, even if a customer typed a name in a note.
function estimateRecord(plan) {
 const scope = [], projects = new Set();
 let low = 0, high = 0, priced = 0, partial = false;
 for (const [index, room] of plan.entries()) {
  const i = room.i;
  const fields = [types[i]];
  const clean = newRoom(i);
  if (i<5 && materialPrompt(room)) return {error: title(index,plan) + ' • ' + materialPrompt(room)};
  if (invalidSize(room)) return {error: 'Check the measurement for ' + title(index,plan) + '.'};
  for (const [key, label, options] of questions[i]) {
   if (key === 'size' && room.exact !== '') {
    clean.exact = String(Number(room.exact));
    fields.push('Size: ' + clean.exact + ' ' + unit(i));
    continue;
   }
   const selected = options.filter(v => Array.isArray(room[key]) ? room[key].includes(v) : room[key] === v);
   if (!selected.length) return {error: 'Finish the questions for ' + title(index,plan) + ' before sending.'};
   clean[key] = Array.isArray(room[key]) ? selected : selected[0];
   const q = key === 'size' && sizes[i][options.indexOf(selected[0])];
   fields.push(label + ' ' + selected.join(', ') + (q ? ' (~' + q + ' ' + unit(i) + ')' : ''));
  }
  if (i < 5) {
   clean.mode = room.mode;
   clean.tier = room.tier;
   fields.push('Materials: ' + modes[room.mode] + (room.mode === 0 ? ' / ' + tiers[room.tier][0] : ''));
   const extra = settings[i].filter(v => room.more.includes(v));
   clean.more = extra;
   if (extra.length) fields.push('Extras: ' + extra.join(', '));
  }
  const result = quote(clean);
  if (result.reason) {
   fields.push('Individual quote required');
   partial = true;
  } else {
   priced++;
   low += result.total[0];
   high += result.total[1];
   fields.push('Guide: ' + band(result.total), 'Labour: ' + band(result.l),
     'Materials: ' + (result.a ? band(result.a) : 'excluded'));
   if (!result.a || result.separate.length) partial = true;
   if (result.separate.length) fields.push('Separate: ' + result.separate.join(', '));
  }
  projects.add(types[i]);
  scope.push((index + 1) + '. ' + fields.join('\n'));
 }
 if (!scope.length) return {error: 'Choose a job first.'};
 return {
  project: [...projects].join(', '),
  guide: priced ? band([low, high]) + (partial ? ' (priced work only)' : '') : 'Individual quote required',
  scope: scope.join('\n\n')
 };
}

function extensionBudget(area){
 if(!Number.isInteger(area)||area<20||area>40)return null;
 return {project:'Extension',guide:band([2700*area,3400*area]),scope:'Dublin single-storey rear extension, '+area+' m², standard build including VAT'};
}

const sentPlans = new Set();
let pending = false;
function syncSend() {
 const record = estimateRecord(rooms);
 const sent = sentPlans.has(JSON.stringify(record));
 $('sendEstimate').disabled = !!record.error || pending || sent;
 $('sendEstimate').textContent = pending ? 'Sending…' : sent ? 'Estimate sent ✓' : 'Send estimate';
 $('sendStatus').textContent = pending ? 'Sending your selections…' : record.error ||
  (sent ? 'Thank you. Your estimate was sent to VML. Your plan stays here.' : '');
}

async function submitEstimate(event) {
 event.preventDefault();
 const form = event.currentTarget;
 const record = estimateRecord(rooms);
 if (form.elements['bot-field'].value) return;
 await sendRecord(record);
}
async function sendRecord(record) {
 const key = JSON.stringify(record);
 if (pending || record.error || sentPlans.has(key)) return;
 const body = new URLSearchParams({'form-name':'estimates', ...record, 'bot-field':''});
 pending = true;
 updateExtension();
 syncSend();
 const controller = new AbortController();
 const timer = setTimeout(() => controller.abort(), 15000);
 try {
  const response = await fetch('/', {
   method:'POST', body, credentials:'omit', referrerPolicy:'no-referrer',
   signal:controller.signal, headers:{'Content-Type':'application/x-www-form-urlencoded'}
  });
  if (!response.ok) throw new Error('Submission unconfirmed');
  sentPlans.add(key);
 } catch {
  // Keep the entire plan for review or retry.
 } finally {
  clearTimeout(timer);
  pending = false;
  updateExtension();
  if (record.project==='Extension' && !sentPlans.has(key) && JSON.stringify(currentExtension())===key) {
   $('extensionStatus').textContent='Delivery unconfirmed. Please try again later.';
  }
  if (rooms.length) {
   syncSend();
   if (record.project!=='Extension' && !sentPlans.has(key) && JSON.stringify(estimateRecord(rooms)) === key) {
    $('sendStatus').textContent = 'We couldn’t confirm delivery. Your plan is still here. Please try again later.';
   }
  }
 }
}

function materials(d) {
 const choices=(items,selected)=>'<option value="">Choose…</option>'+items.map((label,k)=>
  '<option value="'+k+'" '+(selected===k?'selected':'')+'>'+label+'</option>').join('');
 return '<fieldset class="ask materials"><legend>Materials (required)</legend><div class="fields">'+
  '<label>Who will supply materials?<select id="supplier" required>'+choices(modes,d.mode)+'</select></label>'+
  '<label id="finish" '+(d.mode!==0?'hidden':'')+'>Materials range<select id="level" '+(d.mode===0?'required':'disabled')+'>'+choices(tiers.map(t=>t[0]),d.tier)+'</select></label></div>'+
  '<p class="hint">'+materialHints[d.i]+'</p><p id="labourHint" class="hint" '+(d.mode===1||d.mode===2?'':'hidden')+'>This guide covers labour only. Materials are excluded.</p></fieldset>';
}
function render(){
 $('remove').textContent='Remove';
 const d=rooms[at],i=d.i;
 $('tabs').hidden=rooms.length===1;
 $('tabs').innerHTML=rooms.map((r,k)=>'<button data-index="'+k+'" aria-pressed="'+(k===at)+'">'+title(k)+'</button>').join('');
 $('roomTitle').textContent=rooms.length===1?types[i]:title(at);
 const painting=i===2;
 $('panel').innerHTML=(painting?question(d,questions[i][0])+
  '<p class="hint">Only interior walls have an online price. We quote ceilings, outside painting and other surfaces separately.</p>':'')+
  '<div id="pricedOptions" '+(outsideGuide(d)?'hidden':'')+'>'+
  questions[i].slice(painting?1:0).map(q=>question(d,q)).join('')+materials(d)+
  '<details id="extras"><summary>Measurements and extras (optional)</summary>'+
  '<label>'+(i===1?'Exact number of units':painting?'Interior wall area in m²':'Exact area in m²')+'<input type="number" min="0" step="'+(i===1?'1':'0.1')+'" inputmode="decimal" id="exact" placeholder="Use rough size" value="'+esc(d.exact)+'"></label>'+
  settings[i].map(x=>'<label class="tick"><input type="checkbox" value="'+x+'" '+(d.more.includes(x)?'checked':'')+'>'+x+'</label>').join('')+
  '<label>Notes for a personal quote only<input id="roomNote" maxlength="250" placeholder="Optional, excluded from Send estimate" value="'+esc(d.note)+'"></label></details></div>';
 $('next').textContent=at<rooms.length-1?'Next room →':'Review plan →';
 $('clone').textContent=i===0?'+ Another bathroom':'+ Copy this job';
 update();
}
function update(){
 syncSend();
 const list=rooms.map(quote),priced=list.filter(x=>x.l),total=[0,1].map(n=>priced.reduce((a,r)=>a+r.total[n],0));
 const partial=list.some(r=>r.reason||r.separate.length||!r.a);
 const line=(n,v)=>'<div class="line"><span>'+n+'</span><b>'+v+'</b></div>';
 const wallsOnly=rooms.length===1 && rooms[0].i===2 && rooms[0].surface.length>1;
 const label=!priced.length?'Your plan':wallsOnly?(priced[0].a?'Interior walls only':'Wall labour only'):priced.every(r=>!r.a)&&priced.length===rooms.length?'Labour only':partial?'Priced work only':'Guide price';
 const amount=priced.length?band(total):rooms.length+(rooms.length===1?' job':' jobs');
 const current=list[at];
 const room=rooms[at];
 const manualOnly=outsideGuide(room);
 $('pricedOptions').hidden=manualOnly;
 $('directQuote').hidden=!(manualOnly || (room.i===2 && room.surface.length>1) ||
  (current.reason && !estimateRecord([room]).error));
 $('next').hidden=manualOnly;
 $('clone').hidden=manualOnly;
 $('estimateHere').innerHTML=current.reason?esc(current.reason):'<b>'+band(current.total)+'</b> · '+current.q+' '+unit(rooms[at].i)+' · '+(current.a?tiers[rooms[at].tier][0]:'Labour only')+(current.separate.length?'<div class="minor">Priced separately — '+esc(current.separate.join(', '))+'</div>':'');
 $('results').innerHTML='<div id="label">'+label+'</div><div id="total">'+amount+'</div>'+
 list.map((r,k)=>'<div class="line"><b>'+title(k)+'</b><button data-edit="'+k+'">Edit</button></div>'+(r.reason?'<p>'+esc(r.reason)+'</p>':(rooms.length>1?'<b>'+band(r.total)+'</b>':'')+line('Labour',band(r.l))+line('Materials',r.a?band(r.a):'Excluded')+(r.separate.length?'<div class="meet">Priced separately — '+esc(r.separate.join(', '))+'</div>':''))).join('')+
 (priced.length?'<p>For a final price, request a personal quote so we can check your measurements and finishes.</p>':'')+
 '<details><summary>What’s included?</summary><p>We use the approximate sizes shown unless you enter a measurement. Material prices vary with the products you choose. Materials are included only when you choose VML supply. A bathroom assumes a toilet, sink, one bath or shower and standard tiling. Kitchen prices cover cabinets and a worktop. Appliances are priced separately. Painting assumes two coats on interior walls.</p><p>Waste collection, specialist work and hidden repairs are extra. We’ll confirm measurements, shared costs and VAT before a quote.</p></details>';
 $('mobile').innerHTML='<span>'+label+'</span><b>'+amount+'</b>';
 const lines=['Hi VML, I’d like a quote for the following work.'];
 rooms.forEach((d,k)=>{
 lines.push('',title(k));
 for(const [key,name] of questions[d.i]){
 if(outsideGuide(d)&&key!=='surface')continue;
 if(key==='size'&&d.exact!==''){lines.push(invalidSize(d)?'Size to be confirmed':'Size — '+d.exact+' '+unit(d.i));continue}
 const ans=Array.isArray(d[key])?d[key].join(', '):d[key];
 if(ans)lines.push(name+' '+ans+(key==='size'&&ans!=='Not sure'?' (about '+sizes[d.i][['Small','Medium','Large'].indexOf(ans)]+' '+unit(d.i)+')':''));
 }
 if(d.i<5&&!outsideGuide(d)&&d.mode!==null)lines.push('Materials — '+modes[d.mode]+(d.mode===0&&d.tier!==null?' • '+tiers[d.tier][0]:''));
 if(!outsideGuide(d)&&d.more.length)lines.push(d.more.join(', '));
 if(d.note.trim())lines.push(d.note.trim());
 if(list[k].reason)lines.push('Please check the details with me.');
 });
 if($('town').value.trim())lines.push('','Area — '+$('town').value.trim());
 $('draft').value=lines.join('\n');$('feedback').textContent='';
}

function screen(which){
 $('sendPlan').hidden=which==='picker'||rooms.some(outsideGuide);
 if(which==='editor') $('editor').append($('sendPlan'));
 if(which==='brief') $('reviewSend').append($('sendPlan'));
 for(const id of ['picker','editor','brief'])$(id).hidden=id!==which;
 $('summary').hidden=which==='picker'||(which==='editor'&&outsideGuide(rooms[at]));$('bar').hidden=which!=='editor'||outsideGuide(rooms[at]);$('intro').hidden=which!=='picker';
 $('layout').classList.toggle('single',which!=='editor');
 $('back').hidden=!rooms.length;
 $('jump').hidden=which==='brief';
 $('summary').classList.toggle('reviewing',which==='brief');
 window.scrollTo(0,0);
}
function openRoom(k){at=k;render();screen('editor')}
function choose(){screen('picker')}
$('services').innerHTML=[1,0,3,4,2].map(i=>'<button data-type="'+i+'"><img alt="" src="images/optimized/'+jobs[i][1]+'-480.webp">'+types[i]+'</button>').join('');
$('bespoke').innerHTML=[10,5,9,6,7,8,11].map(i=>'<button class="plain" data-type="'+i+'">'+types[i]+' ↗</button>').join('');
$('bespoke').onclick=e=>{
 const b=e.target.closest('button');
 if(!b)return;
 const i=Number(b.dataset.type);
 openQuote(i);
};
$('directQuote').onclick=()=>openQuote();
$('services').onclick=e=>{const b=e.target.closest('button');if(b){rooms.push(newRoom(+b.dataset.type));openRoom(rooms.length-1)}};
$('panel').onclick=e=>{
 const b=e.target.closest('button[data-choice]');if(!b)return;
 const d=rooms[at],key=b.dataset.choice;change(d,key,+b.dataset.n);
 const spec=questions[d.i].find(x=>x[0]===key);
 for(const btn of b.parentElement.children){const v=spec[2][+btn.dataset.n];btn.setAttribute('aria-pressed',spec[3]?d[key].includes(v):v===d[key])}
 if(key==='size')$('exact').value='';
 if(key==='surface'&&d.i===2){
  const manual=outsideGuide(d);
  $('sendPlan').hidden=rooms.some(outsideGuide);
  $('summary').hidden=manual;
  $('bar').hidden=manual;
 }
 update()
};
$('panel').oninput=e=>{
 const t=e.target,d=rooms[at];
 if(t.id==='exact'){d.exact=t.value;d.size='';for(const b of $('panel').querySelectorAll('[data-choice="size"]'))b.setAttribute('aria-pressed','false')}
 if(t.id==='supplier'){
  d.mode=t.value===''?null:Number(t.value);
  $('finish').hidden=$('level').disabled=d.mode!==0;
  $('level').required=d.mode===0;
  $('labourHint').hidden=d.mode!==1&&d.mode!==2;
 }
 if(t.id==='level')d.tier=t.value===''?null:Number(t.value);
 if(t.id==='roomNote')d.note=t.value;
 if(t.type==='checkbox')d.more=t.checked?[...d.more,t.value]:d.more.filter(v=>v!==t.value);
 update()
};
$('tabs').onclick=e=>{const b=e.target.closest('button');if(b)openRoom(+b.dataset.index)};
$('results').onclick=e=>{const b=e.target.closest('[data-edit]');if(b)openRoom(+b.dataset.edit)};
$('more').onclick=$('add').onclick=choose;
$('back').onclick=()=>openRoom(at);
$('clone').onclick=()=>{const copy=rooms[at].i===0?newRoom(0):JSON.parse(JSON.stringify(rooms[at]));copy.note='';rooms.push(copy);openRoom(rooms.length-1)};
$('remove').onclick=()=>{if($('remove').textContent!=='Confirm removal'){$('remove').textContent='Confirm removal';setTimeout(()=>$('remove').textContent='Remove',3500);return}
 rooms.splice(at,1);$('remove').textContent='Remove';if(!rooms.length){$('town').value='';choose()}else openRoom(Math.min(rooms.length-1,at))};
const review=()=>{update();screen('brief')};
function personalQuote(e){
 if(!rooms.length)return;
 e.preventDefault();
 review();
 $('personalQuote').open=true;
 $('continue').focus();
}
$('headerQuote').onclick=personalQuote;
$('priceQuote').onclick=personalQuote;
// The current navigation item returns to the job picker without resetting the plan.
document.querySelector('.nav-estimator').onclick=e=>{e.preventDefault();choose()};
$('wantReply').onclick=personalQuote;
$('sendPlan').addEventListener('submit',submitEstimate);
$('jump').onclick=$('review').onclick=review;
$('next').onclick=()=>at+1<rooms.length?openRoom(at+1):review();
$('town').oninput=update;
$('copy').onclick=async()=>{try{await navigator.clipboard.writeText($('draft').value);$('feedback').textContent='Copied. Nothing sent.'}catch{$('draft').select();$('feedback').textContent='Press and hold the message to copy it.'}};
choose();

// Pass only the customer's brief, never calculated prices or contact details in URLs.
const services=['bathroom','kitchen','painting','tiling','flooring','extension','shed','carpentry','carpentry','extension','renovation','Other'];
const params=new URLSearchParams(location.search);
const source=params.get('utm_source')?.toLowerCase();
function route(path){
 const url=new URL(path,location.href);
 if(['youtube','instagram','facebook','linkedin','tiktok','google_maps','gbp','google_business_profile'].includes(source))url.searchParams.set('utm_source',source);
 return url;
}
$('continue').onclick=()=>openQuote();
function openQuote(extra){
 const chosen=rooms.map(d=>d.i===9&&d.use==='Attic'?'attic':services[d.i]);
 if(extra!==undefined)chosen.push(services[extra]);
 const service=chosen.every(s=>s===chosen[0])?chosen[0]:'renovation';
 const url=route('contact.html');
 url.searchParams.set('service',service);
 try{
  let message=rooms.length?$('draft').value:'';
  if(extra!==undefined)message=message?message+'\n\n'+types[extra]:'I’d like a quote for '+types[extra].toLowerCase()+'.';
  if(extra===5 && currentExtension())message+=' Single-storey rear extension, approximately '+$('extensionArea').valueAsNumber+' m².';
  sessionStorage.setItem('vmlQuotePlan',JSON.stringify({service,message,town:$('town').value.trim(),created:Date.now()}));
  url.searchParams.set('plan','1');
 }catch{
  if(extra!==undefined||$('brief').hidden){location.assign(url.href);return}
  $('feedback').innerHTML='Copy the message above, then <a href="'+url.href+'">open the quote form</a> and paste it into project details.';
  return;
 }
 location.assign(url.href);
};
$('headerQuote').href=route('contact.html').href;
function currentExtension(){
 return extensionBudget($('extensionArea').valueAsNumber);
}
function updateExtension(){
 const record=currentExtension();
 const area=$('extensionArea');
 $('extensionResult').textContent=record ? record.guide+' including VAT' : area.value || area.validity.badInput ? 'Enter a whole number from 20 to 40 m². For other sizes, request a quote.' : '';
 $('extensionShare').hidden=!record;
 const sent=sentPlans.has(JSON.stringify(record));
 $('extensionSend').disabled=pending||sent;
 $('extensionStatus').textContent=sent?'Estimate sent ✓':pending?'Sending…':'';
}
$('extensionArea').oninput=updateExtension;
$('extensionSend').onclick=()=>{const record=currentExtension();if(record)sendRecord(record)};
$('extensionQuote').onclick=()=>openQuote(5);
updateExtension();
const initial=services.indexOf(params.get('service'));
if(initial>=0&&initial<5){rooms.push(newRoom(initial));openRoom(0)}
else if(location.hash==='#extension') window.addEventListener('load',()=>{
 if(!$('picker').hidden) $('extension').scrollIntoView({behavior:'instant'});
},{once:true});
