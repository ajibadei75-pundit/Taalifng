/* Taalif NG | Job Compass (careers explorer) and Skill Match (course skills vs. your profile and the Skills Academy). */
(function(){
var $=function(i){return document.getElementById(i)},A=window.AssessCore;
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
var ST={q:'',f:''};
function careers(){var map={};COURSES.forEach(function(c){c.careers.forEach(function(j){(map[j]=map[j]||{title:j,courses:[],fields:{}}).courses.push(c);map[j].fields[c.f]=1})});return Object.keys(map).map(function(k){return map[k]}).sort(function(a,b){return a.title.localeCompare(b.title)})}
function jobHtml(){var list=careers().filter(function(j){return (!ST.f||Object.keys(j.fields).indexOf(ST.f)>-1)&&j.title.toLowerCase().indexOf(ST.q)>-1});
return '<div class="card cmp-bar"><input type="search" id="jq" placeholder="Search careers, for example nurse or accountant" aria-label="Search careers" value="'+esc(ST.q)+'"><select id="jf" aria-label="Field"><option value="">All fields</option>'+window.FIELDS.map(function(f){return '<option'+(ST.f===f?' selected':'')+'>'+esc(f)+'</option>'}).join('')+'</select></div>'
+'<p class="hint">'+list.length+' careers. Each shows the courses that lead to it.</p><div class="jc-grid">'+(list.length?list.map(function(j){return '<article class="card jc"><h3>'+esc(j.title)+'</h3><p class="note-s">Studied through</p><ul class="cl">'+j.courses.slice(0,4).map(function(c){return '<li><button type="button" class="linkbtn" data-skill="'+esc(c.id)+'">'+esc(c.n)+'</button></li>'}).join('')+'</ul></article>'}).join(''):'<div class="card"><h3>No careers match</h3><p>Try a different word or field.</p></div>')+'</div>'}
function skillHtml(){var sel=TQ.skillCourse||COURSES[0].id;var c=COURSES.filter(function(x){return x.id===sel})[0]||COURSES[0];
var prof=TQ.load?null:null;var saved=(function(){try{return JSON.parse(localStorage.getItem('tq-assess'))}catch(e){return null}})();
var plan=saved&&saved.answers&&A.complete(saved.answers).done?A.skillPlan(A.score(saved.answers),c):null;
return '<div class="card cmp-bar"><label class="grow">Course you want to study or are studying<select id="sc">'+window.FIELDS.map(function(f){return '<optgroup label="'+esc(f)+'">'+COURSES.filter(function(x){return x.f===f}).map(function(x){return '<option value="'+x.id+'"'+(x.id===c.id?' selected':'')+'>'+esc(x.n)+'</option>'}).join('')+'</optgroup>'}).join('')+'</select></label></div>'
+'<div class="card sk-card"><h3>'+esc(c.n)+'</h3><p>'+esc(c.about)+'</p><h4 class="rh">Skills this course builds</h4><ul class="cl">'+c.skills.map(function(s){return '<li>'+esc(s)+'</li>'}).join('')+'</ul><h4 class="rh">Core subjects</h4><p>'+c.req.map(esc).join(', ')+'</p>'
+(plan?'<h4 class="rh">How your strengths match</h4><p>'+plan.courseSkills.map(function(k){return (k.ready?'Ready: ':'Build: ')+esc(k.skill)}).join('<br>')+'</p>':'<p class="hint">Take the assessment to see how your strengths match this course.</p>')
+'<h4 class="rh">Start with these Skills Academy modules</h4><ul class="cl">'+(plan?plan.academy.slice(0,4):["Computer appreciation and digital literacy","Microsoft Word","Microsoft Excel","Email and professional communication"]).map(function(k){return '<li>'+esc(k)+'</li>'}).join('')+'</ul>'
+'<div class="sp-actions"><a class="btn sec" href="#match">Take Course Match</a><a class="btn ghost" href="#assess">Take the assessment</a><button class="btn ghost" type="button" data-ai-explain="'+esc(c.id)+'">Explain this course with AI</button></div><div id="ai-box"></div></div>'}
function mount(){var box=$('jcb');if(!box)return;box.innerHTML=jobHtml();bindJobs()}
function bindJobs(){var q=$('jq'),f=$('jf');if(q)q.oninput=function(){ST.q=this.value.toLowerCase();mount();var n=$('jq');n.focus();n.setSelectionRange(n.value.length,n.value.length)};if(f)f.onchange=function(){ST.f=this.value;mount()}}
function mountSkill(){var box=$('skb');if(!box)return;box.innerHTML=skillHtml();var s=$('sc');if(s)s.onchange=function(){TQ.skillCourse=this.value;mountSkill()}}
TQ.mounts=TQ.mounts||{};TQ.mounts.careers=function(){mount();mountSkill()};
TQ.careersPage={html:function(){return '<div id="jcb"></div><h3 class="sh">Skill Match</h3><div id="skb"></div>'}};
if(document.getElementById('jcb'))TQ.mounts.careers();
document.addEventListener('click',function(e){var b=e.target.closest('[data-skill]');if(!b)return;TQ.skillCourse=b.dataset.skill;mountSkill();var s=$('skb');if(s)s.scrollIntoView({behavior:'smooth'})});
})();
