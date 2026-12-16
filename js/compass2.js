/* Taalif NG | Course Compass: search, filter, course detail with tabs (overview, subjects, skills, roadmap, careers), compare and AI explanation for courses not yet listed. */
(function(){
var $=function(i){return document.getElementById(i)},st={q:'',f:'',id:(COURSES[0]&&COURSES[0].id)||'',tab:'overview',cmp:[]};
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function byId(id){return COURSES.filter(function(c){return c.id===id})[0]}
function matches(){var q=st.q.trim().toLowerCase();return COURSES.filter(function(c){return(!st.f||c.f===st.f)&&(!q||(c.n+' '+c.f+' '+c.careers.join(' ')+' '+c.study.join(' ')).toLowerCase().indexOf(q)>-1)})}
function list(l){return '<ul class="cl2">'+l.map(function(x){return '<li>'+esc(x)+'</li>'}).join('')+'</ul>'}
function tabs(){var T=[['overview','Overview'],['subjects','Subjects'],['skills','Skills'],['roadmap','Roadmap'],['careers','Careers']];
return '<div class="ctabs" role="tablist" aria-label="Course details">'+T.map(function(t){return '<button type="button" role="tab" id="tab-'+t[0]+'" aria-selected="'+(st.tab===t[0])+'" aria-controls="cpanel" tabindex="'+(st.tab===t[0]?0:-1)+'" data-tab="'+t[0]+'">'+t[1]+'</button>'}).join('')+'</div>'}
function panel(c){var t=courseTech(c);var body={
overview:'<p class="lead">'+esc(c.about)+'</p><div class="facts3"><div><span>Duration</span><b>About '+c.yrs+' years</b></div><div><span>Field</span><b>'+esc(c.f)+'</b></div><div><span>Professional body</span><b>'+esc(c.body||'Not specific')+'</b></div></div><h4>Who this suits</h4>'+list(c.fit)+'<h4>What to expect</h4><p>'+esc(c.hard)+'</p>',
subjects:'<h4>JAMB UTME core subjects</h4><div class="chips">'+c.req.map(function(r){return '<span class="pillc">'+esc(r)+'</span>'}).join('')+'</div><p class="hint">Most universities add one more subject that varies. Confirm the full combination in the current JAMB brochure and with your chosen institution.</p><h4>What you study</h4>'+list(c.study),
skills:'<h4>Skills this course builds</h4>'+list(c.skills)+'<h4>Tech skills to add</h4><div class="tech">'+t.skills.map(function(k){return '<div class="techi"><b>'+esc(k.n)+'</b><span class="lvl">'+esc(k.lvl)+'</span><p>'+esc(k.why)+'</p></div>'}).join('')+'</div>',
roadmap:'<p class="hint">A 12-month plan using free resources. Adjust the pace to your school timetable.</p><ol class="rmap">'+t.roadmap.map(function(p){return '<li><span class="rp">'+esc(p.p)+'</span><div><b>'+esc(p.t)+'</b><ul class="cl2">'+p.g.map(function(g){return '<li>'+esc(g)+'</li>'}).join('')+'</ul><p class="res">'+p.r.map(function(k){var r=RES_FREE[k];return '<a href="'+esc(r.u)+'" target="_blank" rel="noopener noreferrer">'+esc(r.n)+'</a>'}).join(' \u00b7 ')+'</p></div></li>'}).join('')+'</ol>',
careers:'<h4>Careers</h4>'+list(c.careers)+'<p class="hint">Typical employers and roles vary by region. Salary information is not shown until it is verified from an official source.</p>'};
return '<div class="cpanel" id="cpanel" role="tabpanel" aria-labelledby="tab-'+st.tab+'">'+body[st.tab]+'</div>'}
function detail(c){var inCmp=st.cmp.indexOf(c.id)>-1;
return '<article class="cdet" aria-live="polite"><div class="cdh2"><div><span class="field">'+esc(c.f)+'</span><h3>'+esc(c.n)+'</h3></div><div class="cacts"><button class="btn sm" type="button" data-ai="'+esc(c.id)+'">Explain with AI</button><button class="mini'+(inCmp?' on':'')+'" type="button" data-cmp="'+esc(c.id)+'" aria-pressed="'+inCmp+'">'+(inCmp?'Remove from compare':'Add to compare')+'</button></div></div>'+tabs()+panel(c)+'<div id="ai-box"></div></article>'}
function notFound(q){return '<div class="nf card"><h3>Not in our list yet</h3><p>We have no verified entry for <b>'+esc(q)+'</b>. You can:</p><div class="cacts"><button class="btn sm" type="button" data-ai-new="'+esc(q)+'">Get an unverified AI overview</button><button class="btn sm ghost" type="button" data-req="'+esc(q)+'">Request this course</button></div><p class="note-s">AI overviews are not checked by Taalif. Confirm everything with JAMB, the institution and the professional body. Requests help us decide which courses to add.</p><div id="ai-box"></div></div>'}
function compare(){if(st.cmp.length<2)return '';var rows=st.cmp.map(byId);return '<section class="cmpx card"><h3>Compare courses</h3><div class="tw"><table class="cmpt"><thead><tr><th></th>'+rows.map(function(c){return '<th>'+esc(c.n)+'</th>'}).join('')+'</tr></thead><tbody>'+[['Duration',function(c){return c.yrs+' years'}],['Core subjects',function(c){return c.req.join(', ')}],['Key skills',function(c){return c.skills.slice(0,3).join(', ')}],['Careers',function(c){return c.careers.slice(0,3).join(', ')}]].map(function(r){return '<tr><th scope="row">'+r[0]+'</th>'+rows.map(function(c){return '<td>'+esc(r[1](c))+'</td>'}).join('')+'</tr>'}).join('')+'</tbody></table></div></section>'}
function render(){var l=matches(),c=byId(st.id);
var chips='<div class="fchips" role="group" aria-label="Field"><button type="button" class="chip" data-f="" aria-pressed="'+(!st.f)+'">All fields</button>'+window.FIELDS.map(function(f){return '<button type="button" class="chip" data-f="'+esc(f)+'" aria-pressed="'+(st.f===f)+'">'+esc(f)+'</button>'}).join('')+'</div>';
var search='<div class="search"><label class="sr" for="cq">Search courses</label><input id="cq" type="search" placeholder="Search any course, career or skill" value="'+esc(st.q)+'" autocomplete="off"></div>';
var items=l.map(function(x){return '<button type="button" class="citem'+(x.id===st.id?' on':'')+'" data-id="'+esc(x.id)+'" aria-current="'+(x.id===st.id)+'"><b>'+esc(x.n)+'</b><span>'+esc(x.f)+'</span></button>'}).join('');
var main=c&&l.some(function(x){return x.id===c.id})?detail(c):(l.length?detail(l[0]):'');
var miss=!l.length&&st.q.trim()?notFound(st.q.trim()):'';
$('cmp2').innerHTML='<div class="cmp-shell">'+search+chips+'<div class="cmp-grid"><aside class="clist" aria-label="Courses"><p class="count">'+l.length+' of '+COURSES.length+' courses</p>'+(items||'')+'</aside><section class="cmain">'+(miss||main)+'</section></div>'+compare()+'</div>';
if(!st.id&&l.length)st.id=l[0].id}
function focusSearch(){var s=$('cq');if(s){var p=s.selectionStart;s.focus();try{s.setSelectionRange(p,p)}catch(e){}}}
document.addEventListener('click',function(e){var t;
if((t=e.target.closest('[data-f]'))&&t.closest('#cmp2')){st.f=t.dataset.f;render();return}
if((t=e.target.closest('[data-id]'))&&t.closest('#cmp2')){st.id=t.dataset.id;st.tab='overview';render();return}
if((t=e.target.closest('[data-tab]'))&&t.closest('#cmp2')){st.tab=t.dataset.tab;render();var n=$('tab-'+st.tab);if(n)n.focus();return}
if((t=e.target.closest('[data-cmp]'))&&t.closest('#cmp2')){var id=t.dataset.cmp,k=st.cmp.indexOf(id);if(k>-1)st.cmp.splice(k,1);else if(st.cmp.length<3)st.cmp.push(id);else{TQ.toast&&TQ.toast('You can compare up to three courses.','err');return}render();return}
if((t=e.target.closest('[data-ai]'))&&t.closest('#cmp2')){var c=byId(t.dataset.ai);aiExplain(c.id,{course:{name:c.n,field:c.f,jamb_core_subjects:c.req,duration_years:c.yrs,study:c.study,skills:c.skills,careers:c.careers,fit:c.fit,challenges:c.hard,professional_body:c.body}});return}
if((t=e.target.closest('[data-ai-new]'))){aiNew(t.dataset.aiNew);return}
if((t=e.target.closest('[data-req]'))){requestCourse(t.dataset.req);return}
});
document.addEventListener('keydown',function(e){var tb=e.target.closest&&e.target.closest('.ctabs');if(!tb)return;var order=['overview','subjects','skills','roadmap','careers'],i=order.indexOf(st.tab);
if(e.key==='ArrowRight'||e.key==='ArrowLeft'){var j=e.key==='ArrowRight'?(i+1)%order.length:(i+order.length-1)%order.length;st.tab=order[j];render();var n=$('tab-'+st.tab);if(n)n.focus();e.preventDefault()}});
document.addEventListener('input',function(e){if(e.target.id==='cq'){st.q=e.target.value;render();focusSearch()}});
function aiExplain(id,payload){var box=$('ai-box');if(!box||!window.TQAI)return;TQAI.call('explain',payload,box)}
function aiNew(name){var box=$('ai-box');if(!box||!window.TQAI)return;TQAI.call('explain',{course:{name:name,unverified:true,note:'Not in the Taalif course list. Describe it cautiously and mark every point to confirm.'}},box)}
function requestCourse(name){TQ.openD('<h3>Request a course</h3><form id="crf" class="fg"><label class="w2">Course name<input name="n" required minlength="3" maxlength="160" value="'+esc(name)+'"></label><label class="w2">Why should we add it? (optional)<textarea name="m" rows="3" maxlength="1000"></textarea></label><label class="w2">Your email or phone, if you want a reply (optional)<input name="c" maxlength="200"></label><p id="crm" class="note-s w2" role="alert"></p><button class="btn w2" type="submit">Send request</button></form>',true);
$('crf').onsubmit=function(e){e.preventDefault();var f=new FormData(e.target);var row={course_name:f.get('n').trim(),note:f.get('m')||null,contact:f.get('c')||null,status:'new'};
var done=function(){$('dlg').close();TQ.toast('Thank you. Your request has been received.')};
if(TQ.db&&TQ.db.on)TQ.db.cl.from('course_requests').insert(row).then(function(r){if(r.error){$('crm').textContent='Could not send. Please try again.';return}done()});else{done()}}}
window.TQCompass={render:render};
render();
})();
