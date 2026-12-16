/* Taalif NG | Features: local data store, applications, Course Match, Course Compass, counselling, resources, scroll reveal */
window.TQ=(function(){var K='tq-data',d={};try{d=JSON.parse(localStorage.getItem(K))||{}}catch(e){}
function w(){try{localStorage.setItem(K,JSON.stringify(d))}catch(e){}}
return{load:function(k,f){return d[k]===undefined?f:d[k]},save:function(k,v){d[k]=v;w()},add:function(k,v){(d[k]=d[k]||[]).unshift(v);w()},ref:function(p){return p+'-'+new Date().getFullYear()+'-'+Math.floor(1000+Math.random()*9000)}}})();
(function(){
var $=function(i){return document.getElementById(i)},cfg=window.TAALIF||{},C=window.COURSES,RS=window.RES;
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function post(k,o){if(TQ.db&&TQ.db.on)TQ.db.submit(k,o);if(cfg.formEndpoint)fetch(cfg.formEndpoint,{method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json'},body:JSON.stringify(Object.assign({kind:k},o))}).catch(function(){})}
function nt(){return cfg.supabaseUrl?'We have received it and will be in touch.':cfg.formEndpoint?'We will contact you by email.':'Saved on this device. To receive submissions in your inbox, add a form endpoint in js/config.js.'}
if(TQ.load('apps',null)===null&&!cfg.supabaseUrl)TQ.save('apps',[{r:'TNG-2026-0412',n:'Demo Learner',e:'learner@taalif.ng',p:'Classroom management',s:'Under review'},{r:'TNG-2026-0413',n:'Amina Yusuf',e:'amina@example.com',p:'AI in the classroom',s:'Submitted'},{r:'TNG-2026-0414',n:'Tunde Bello',e:'tunde@example.com',p:'JAMB UTME mock series',s:'Submitted'},{r:'TNG-2026-0415',n:'Grace Okoro',e:'grace@example.com',p:'Digital skills',s:'Waitlisted'}]);
/* dialog */
var dg=$('dlg');function openD(h,w){dg.classList.toggle('wide',!!w);dg.innerHTML='<div class="dc"><button class="mini dx" type="button" data-x>Close</button>'+h+'</div>';dg.showModal()}
dg.addEventListener('click',function(e){if(e.target===dg||e.target.closest('[data-x]'))dg.close()});TQ.openD=openD;dg.addEventListener('close',function(){dg.classList.remove('wide');if(location.hash.indexOf('#event-')===0)history.replaceState(null,'',location.pathname+location.search)});
/* applications */
document.addEventListener('click',function(e){var a=e.target.closest('[data-apply]');if(a)apply(a.dataset.apply)});
function apply(p){openD('<h3>Apply: '+esc(p)+'</h3><form id="af"><label>Full name<input name="n" required autocomplete="name"></label><label>Email<input name="e" type="email" required autocomplete="email"></label><label>Phone<input name="ph" type="tel" autocomplete="tel"></label><label>I am a<select name="w"><option>Teacher</option><option>Student</option><option>School representative</option></select></label><button class="btn" type="submit">Submit application</button></form>');
$('af').onsubmit=function(ev){ev.preventDefault();var f=new FormData(ev.target),o={r:TQ.ref('TNG'),n:f.get('n'),e:String(f.get('e')).toLowerCase(),ph:f.get('ph'),w:f.get('w'),p:p,s:'Submitted',t:new Date().toISOString()};TQ.add('apps',o);post('application',o);$('af').outerHTML='<p>Thank you, '+esc(o.n)+'. Your reference is <b>'+o.r+'</b>. Keep it to track your application.</p><p class="hint">'+nt()+'</p>'}}
/* contact */
$('cf').onsubmit=function(ev){ev.preventDefault();var f=new FormData(ev.target),o={n:f.get('n'),e:f.get('e'),r:f.get('r'),m:f.get('m'),t:new Date().toISOString()};TQ.add('messages',o);post('message',o);$('toast').textContent='Message received. '+nt();ev.target.reset()};
/* counselling */
var cb=$('cb');cb.elements.d.min=new Date().toISOString().slice(0,10);
cb.onsubmit=function(ev){ev.preventDefault();var f=new FormData(cb),o={r:TQ.ref('CNS'),n:f.get('n'),e:String(f.get('e')).toLowerCase(),ph:f.get('ph'),ty:f.get('ty'),md:f.get('md'),d:f.get('d'),m:f.get('m'),s:'Requested',t:new Date().toISOString()};TQ.add('bookings',o);post('counselling',o);$('cbm').textContent='Request received. Your reference is '+o.r+'. '+nt();cb.reset()};
/* Course Match */
var Q=[{q:'What do you enjoy doing? Pick up to 3.',m:3,o:[['Solving maths and logic problems','math,tech'],['Helping people feel better','health,people'],['Building or fixing things','build,math'],['Debating and writing','write,lead'],['Drawing, designing, creating','creative,build'],['Running a small business','business,lead'],['Working with plants and animals','nature,sci'],['Teaching or guiding others','people,lead']]},
{q:'Which subjects are your strongest? Pick up to 3.',m:3,o:[['Mathematics','math'],['Biology or Chemistry','sci'],['English or Literature','write'],['Government or History','lead,write'],['Economics or Commerce','business'],['Physics','math,build'],['CRS, IRS or Arabic','faith,people']]},
{q:'Where would you like to work?',m:1,o:[['Hospital or laboratory','health,sci'],['Office or bank','business'],['Outdoors or on site','nature,build'],['School or community','people,faith'],['Studio or tech lab','creative,tech']]},
{q:'What matters most in your future career?',m:1,o:[['Earning well','business,tech'],['Serving my community','people,health,faith'],['Leading and influencing','lead'],['Creating and inventing','creative,tech,build'],['Discovering new knowledge','sci,math']]}];
var qi=0,sel=[],ans=[],mq=$('mq');
function showQ(){var q=Q[qi];mq.innerHTML='<p class="hint">Question '+(qi+1)+' of '+Q.length+'</p><div class="mbar"><b style="width:'+(qi/Q.length*100)+'%"></b></div><h3 style="margin-top:14px">'+q.q+'</h3><div class="opts">'+q.o.map(function(o,i){return '<button type="button" class="chip" data-i="'+i+'" aria-pressed="'+(sel.indexOf(i)>-1)+'">'+o[0]+'</button>'}).join('')+'</div><button class="btn" id="mnx" type="button"'+(sel.length?'':' disabled')+'>'+(qi<Q.length-1?'Next question':'See my matches')+'</button>'}
mq.onclick=function(e){var c=e.target.closest('[data-i]'),q=Q[qi];if(c){var i=+c.dataset.i,p=sel.indexOf(i);if(p>-1)sel.splice(p,1);else if(q.m===1)sel=[i];else if(sel.length<q.m)sel.push(i);showQ();return}
if(e.target.id==='mnx'&&sel.length){ans[qi]=sel;sel=[];qi++;qi<Q.length?showQ():result()}
if(e.target.id==='rt'){qi=0;sel=[];ans=[];$('mr').innerHTML='';showQ()}};
function result(){var w={};ans.forEach(function(a,k){a.forEach(function(i){Q[k].o[i][1].split(',').forEach(function(t){w[t]=(w[t]||0)+(Q[k].m===1?2:1)})})});
var sc=C.map(function(c){return{c:c,s:c.tags.reduce(function(a,t){return a+(w[t]||0)},0)}}).sort(function(a,b){return b.s-a.s}),mx=sc[0].s||1,top=sc.slice(0,3).map(function(x){return{id:x.c.id,n:x.c.n,p:Math.round(60+38*x.s/mx)}});
TQ.save('match',{t:new Date().toISOString(),top:top});
mq.innerHTML='<h3>Your top matches</h3><p class="hint">A guide for conversation, not a prediction. Talk it through with a counsellor.</p><button class="btn ghost" id="rt" type="button">Retake</button>';
$('mr').innerHTML='<div class="cards" style="margin-top:20px">'+top.map(function(t){var c=C.filter(function(x){return x.id===t.id})[0];return '<article class="card"><h3>'+c.n+'</h3><p class="fit">Fit '+t.p+'%</p><div class="mbar"><b data-w="'+t.p+'"></b></div><p style="margin-top:12px">Careers: '+c.careers.join(', ')+'.</p><p>Core JAMB subjects: '+c.req.join(', ')+'.</p><button class="btn sm" type="button" data-c="'+c.id+'">Open in Course Compass</button></article>'}).join('')+'</div><p style="margin-top:18px"><a class="btn" href="#counselling">Talk to a counsellor</a></p>';
setTimeout(function(){document.querySelectorAll('#mr [data-w]').forEach(function(b){b.style.width=b.dataset.w+'%'})},60);$('mr').scrollIntoView({behavior:'smooth',block:'nearest'})}
showQ();
/* scroll reveal */
if('IntersectionObserver' in window&&!matchMedia('(prefers-reduced-motion:reduce)').matches){document.documentElement.classList.add('js');var io=new IntersectionObserver(function(es){es.forEach(function(x){if(x.isIntersecting){x.target.classList.add('in');io.unobserve(x.target)}})},{threshold:.12});document.querySelectorAll('.sec h2,.sec .sub,.sec .card,.steps li,.partner,.trust li').forEach(function(el){el.classList.add('rv');io.observe(el)})}
})();
