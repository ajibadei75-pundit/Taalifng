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
/* Course Compass */
var cm=0,sub=[],cmp=['','',''],ff='',CID=C[0].id,cp=$('cp');
function byId(id){return C.filter(function(x){return x.id===id})[0]}
function savedC(){return TQ.load('savedCourses',[])}
function ul(a){return '<ul class="cl">'+a.map(function(x){return '<li>'+esc(x)+'</li>'}).join('')+'</ul>'}
function tabs(){[].forEach.call(document.querySelectorAll('#compass [data-m]'),function(b){b.setAttribute('aria-pressed',+b.dataset.m===cm)})}
function det(id){var c=byId(id),have=c.req.filter(function(r){return sub.indexOf(r)>-1}),miss=c.req.filter(function(r){return sub.indexOf(r)<0}),sv=savedC().indexOf(id)>-1;
return '<article class="card cdt"><div class="cdh"><div><span class="tag">'+c.f+'</span><h3>'+c.n+'</h3></div><button class="mini'+(sv?' g':'')+'" type="button" data-cs="'+id+'">'+(sv?'Saved':'Save course')+'</button></div><p>'+c.about+'</p>'
+'<div class="cgrid"><div><h4>What you will study</h4>'+ul(c.study)+'</div><div><h4>Skills you will build</h4>'+ul(c.skills)+'</div></div>'
+'<h4>JAMB UTME core subjects</h4><div class="opts" style="margin:6px 0 8px">'+c.req.map(function(r){var g=sub.indexOf(r)>-1;return '<span class="chip sub'+(g?' got':'')+'">'+(g?'\u2713 ':'')+r+'</span>'}).join('')+'</div><p class="hint">Plus usually one more subject that varies by university.'+(sub.length?' You have '+have.length+' of '+c.req.length+' core subjects selected'+(miss.length?' (missing '+miss.join(', ')+')':'')+'.':'')+'</p>'
+'<div class="cgrid"><div><h4>Good fit if</h4>'+ul(c.fit)+'</div><div><h4>Things to expect</h4><p>'+c.hard+'</p></div></div>'
+'<h4>Careers</h4>'+ul(c.careers)
+'<div class="cgrid facts"><p><b>Typical duration</b><br>About '+c.yrs+' years</p><p><b>O-level</b><br>Usually five credits including English and Mathematics</p>'+(c.body?'<p><b>Professional body</b><br>'+c.body+'</p>':'')+'</div>'
+'<h4>Related courses</h4><div class="opts" style="margin:6px 0 4px">'+c.rel.map(function(r){return '<button type="button" class="chip" data-c="'+r+'" aria-pressed="false">'+byId(r).n+'</button>'}).join('')+'</div>'
+'<p class="hint">Combinations and cut-off marks change every year. Confirm in the current JAMB brochure and with your chosen university.</p>'
+'<div class="acts"><a class="btn sm" href="#match">Take Course Match</a><a class="btn sm sec" href="#counselling">Talk to a counsellor</a><button class="mini" type="button" data-cmp="'+id+'">Add to compare</button></div></article>'}
function fchips(){return '<div class="opts" style="margin:0 0 16px"><button type="button" class="chip" data-ff="" aria-pressed="'+(ff==='')+'">All fields</button>'+window.FIELDS.map(function(f){return '<button type="button" class="chip" data-ff="'+f+'" aria-pressed="'+(ff===f)+'">'+f+'</button>'}).join('')+'</div>'}
function paintC(id){if(id)CID=id;var h;
if(cm===0){var l=C.filter(function(c){return !ff||c.f===ff});if(l.length&&!l.some(function(c){return c.id===CID}))CID=l[0].id;var sv=savedC();
h=fchips()+'<label>Choose a course<select id="cs">'+window.FIELDS.filter(function(f){return !ff||f===ff}).map(function(f){return '<optgroup label="'+f+'">'+C.filter(function(c){return c.f===f}).map(function(c){return '<option value="'+c.id+'"'+(c.id===CID?' selected':'')+'>'+c.n+'</option>'}).join('')+'</optgroup>'}).join('')+'</select></label>'+(sv.length?'<p class="hint" style="margin:14px 0 0">Your saved courses:</p><div class="opts" style="margin:6px 0 0">'+sv.map(function(i){return '<button type="button" class="chip" data-c="'+i+'" aria-pressed="false">'+byId(i).n+'</button>'}).join('')+'</div>':'')+'<div id="cd">'+det(CID)+'</div>';cp.innerHTML=h;$('cs').onchange=function(){CID=this.value;$('cd').innerHTML=det(CID)}}
else if(cm===1){var ok=[],near=[];C.forEach(function(c){if(ff&&c.f!==ff)return;var m=c.req.filter(function(r){return sub.indexOf(r)<0});if(!m.length)ok.push(c);else if(m.length===1)near.push([c,m[0]])});
h='<p class="hint">Select the subjects you take or plan to take (at least three).</p><div class="opts">'+window.SUBJ.map(function(s){return '<button type="button" class="chip" data-s="'+s+'" aria-pressed="'+(sub.indexOf(s)>-1)+'">'+s+'</button>'}).join('')+'</div>'+fchips()+(sub.length<3?'<p class="hint">Choose at least three subjects to see results.</p>':'<h4 class="rh">You can aim for ('+ok.length+')</h4>'+(ok.length?'<div class="opts">'+ok.map(function(c){return '<button type="button" class="chip" data-c="'+c.id+'" aria-pressed="false">'+c.n+'</button>'}).join('')+'</div>':'<p>No course matches these subjects yet. Most courses need English, and many need Mathematics.</p>')+'<h4 class="rh">Almost there ('+near.length+')</h4><p class="hint">Add the missing subject to unlock these.</p>'+(near.length?'<div class="opts">'+near.map(function(x){return '<button type="button" class="chip" data-c="'+x[0].id+'" aria-pressed="false">'+x[0].n+' <small>needs '+x[1]+'</small></button>'}).join('')+'</div>':'<p>Nothing is one subject away.</p>'));cp.innerHTML=h}
else{var s2=cmp.filter(Boolean).map(byId);
h='<p class="hint">Compare up to three courses side by side.</p><div class="cmpsel">'+[0,1,2].map(function(i){return '<select data-ci="'+i+'" aria-label="Course '+(i+1)+'"><option value="">Choose course '+(i+1)+'</option>'+C.map(function(c){return '<option value="'+c.id+'"'+(cmp[i]===c.id?' selected':'')+'>'+c.n+'</option>'}).join('')+'</select>'}).join('')+'</div>';
if(s2.length>1){var row=function(t,f){return '<tr><th scope="row">'+t+'</th>'+s2.map(function(c){return '<td>'+f(c)+'</td>'}).join('')+'</tr>'};
h+='<div class="tw"><table class="cmpt"><thead><tr><th></th>'+s2.map(function(c){return '<th>'+c.n+'</th>'}).join('')+'</tr></thead><tbody>'+row('Field',function(c){return c.f})+row('Duration',function(c){return 'About '+c.yrs+' years'})+row('Core JAMB subjects',function(c){return c.req.join(', ')})+row('Professional body',function(c){return c.body||'None specific'})+row('You will study',function(c){return c.study.join(', ')})+row('Careers',function(c){return c.careers.join(', ')})+row('Good fit if',function(c){return c.fit.join(' ')})+'</tbody></table></div>'}else h+='<p>Pick at least two courses to compare.</p>';cp.innerHTML=h}}
$('compass').addEventListener('click',function(e){var m=e.target.closest('[data-m]'),s=e.target.closest('[data-s]'),f=e.target.closest('[data-ff]'),sv=e.target.closest('[data-cs]'),cc=e.target.closest('[data-cmp]');
if(m){cm=+m.dataset.m;tabs();paintC()}
else if(s){var i=sub.indexOf(s.dataset.s);i>-1?sub.splice(i,1):sub.push(s.dataset.s);paintC()}
else if(f){ff=f.dataset.ff;paintC()}
else if(sv){var a=savedC(),k=a.indexOf(sv.dataset.cs);k>-1?a.splice(k,1):a.push(sv.dataset.cs);TQ.save('savedCourses',a);if(TQ.toast)TQ.toast(k>-1?'Removed from saved courses':'Course saved');paintC()}
else if(cc){var id=cc.dataset.cmp;if(cmp.indexOf(id)<0){var e0=cmp.indexOf('');cmp[e0>-1?e0:2]=id}cm=2;tabs();paintC();$('compass').scrollIntoView({behavior:'smooth'})}});
$('compass').addEventListener('change',function(e){var s=e.target.closest('[data-ci]');if(s){cmp[+s.dataset.ci]=s.value;paintC()}});
document.addEventListener('click',function(e){var c=e.target.closest('[data-c]');if(!c)return;cm=0;tabs();paintC(c.dataset.c);$('compass').scrollIntoView({behavior:'smooth'})});
paintC();
/* scroll reveal */
if('IntersectionObserver' in window&&!matchMedia('(prefers-reduced-motion:reduce)').matches){document.documentElement.classList.add('js');var io=new IntersectionObserver(function(es){es.forEach(function(x){if(x.isIntersecting){x.target.classList.add('in');io.unobserve(x.target)}})},{threshold:.12});document.querySelectorAll('.sec h2,.sec .sub,.sec .card,.steps li,.partner,.trust li').forEach(function(el){el.classList.add('rv');io.observe(el)})}
})();
