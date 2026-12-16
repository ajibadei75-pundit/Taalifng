/* Taalif NG | Assessment screens: one question per step, results, saved to the database when signed in (otherwise this browser). */
(function(){
var $=function(i){return document.getElementById(i)},A=window.AssessCore,db=function(){return TQ.db&&TQ.db.on};
var KEY='tq-assess',STEPS=null,i=0,ans={},mode='intro';
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function loadLocal(){try{return JSON.parse(localStorage.getItem(KEY))||null}catch(e){return null}}
function steps(){return A.QUESTIONS.map(function(q){return{type:'likert',q:q}}).concat(A.SCENARIOS.map(function(s){return{type:'choice',q:s}}))}
function box(){return $('asb')}
function intro(){var last=loadLocal();return '<section class="as-hero card"><span class="kicker">Step 1 of 3</span><h3>Discover your strengths</h3><p>This short assessment takes about 8 minutes. It asks about how you think, what you enjoy and how you like to work. There are no right or wrong answers.</p><ul class="cl"><li>'+A.QUESTIONS.length+' statements to rate, and '+A.SCENARIOS.length+' short situations.</li><li>Answer honestly. Your results are guidance, not a test of ability.</li><li>You can stop and come back; your answers are kept until you finish.</li></ul><div class="sp-actions"><button class="btn" type="button" id="asgo">'+(last?'View my last results':'Start the assessment')+'</button>'+(last?'<button class="btn ghost" type="button" id="asnew">Start again</button>':'')+'</div></section>'}
function question(){var s=steps(),st=s[i],q=st.q,total=s.length,pct=Math.round(i/total*100);
var opts=st.type==='likert'?A.LIKERT.map(function(o){return '<button type="button" class="opt'+(String(ans[q.id])===o[0]?' on':'')+'" data-v="'+o[0]+'"><b>'+o[0]+'</b><span>'+o[1]+'</span></button>'}).join(''):q.o.map(function(o,k){return '<button type="button" class="opt'+(String(ans[q.id])===String(k)?' on':'')+'" data-v="'+k+'"><span>'+esc(o[1])+'</span></button>'}).join('');
return '<div class="as-top"><span>Question '+(i+1)+' of '+total+'</span><span>'+pct+'% complete</span></div><div class="rbar" role="progressbar" aria-valuenow="'+pct+'" aria-valuemin="0" aria-valuemax="100"><b style="width:'+pct+'%"></b></div>'
+'<section class="card as-q" id="asq" aria-live="polite"><h3>'+esc(st.type==='likert'?q.t:q.t)+'</h3>'+(st.type==='likert'?'<p class="hint">How much do you agree?</p>':'<p class="hint">Choose the answer closest to what you would do.</p>')+'<div class="opts-v">'+opts+'</div></section>'
+'<div class="sp-actions"><button class="btn ghost" type="button" id="asb-prev"'+(i===0?' disabled':'')+'>Back</button><button class="btn" type="button" id="asb-next" '+(ans[q.id]===undefined?'disabled':'')+'>'+(i===total-1?'See my results':'Next')+'</button></div><p class="note-s">Your answers are saved as you go.</p>'}
function results(){var sc=A.score(ans),st=A.strengths(sc),ranked=A.rankCourses(sc,COURSES),jobs=A.jobsFor(ranked,COURSES),plan=A.skillPlan(sc,null),top=ranked.slice(0,5);
var bars=st.map(function(x){return '<li><span>'+x.label+'</span><div class="rbar sm"><b style="width:'+x.score+'%"></b></div><em>'+x.score+'</em></li>'}).join('');
return '<section class="card as-res"><span class="kicker">Step 2 of 3</span><h3>Your results</h3><p class="hint">Use these as a starting point for a conversation with a counsellor, not as a final decision.</p>'
+'<div class="cgrid"><div><h4 class="rh">Your strengths</h4><ul class="bars">'+bars+'</ul></div><div><h4 class="rh">Areas to develop</h4><ul class="cl">'+plan.developing.map(function(d){return '<li>'+esc(d.label)+'</li>'}).join('')+'</ul><h4 class="rh">Skills to build first</h4><ul class="cl">'+plan.academy.slice(0,4).map(function(k){return '<li>'+esc(k)+'</li>'}).join('')+'</ul></div></div>'
+'<h4 class="rh">Courses that fit your profile</h4><ol class="rank">'+top.map(function(c){return '<li><span><b>'+esc(c.n)+'</b> <span class="note-s">'+esc(c.f)+'</span></span><span class="sc-v">'+c.score+'% fit</span><button class="mini g" type="button" data-cmp="'+esc(c.id)+'">Compare</button></li>'}).join('')+'</ol>'
+'<h4 class="rh">Careers to explore</h4><p>'+jobs.slice(0,6).map(function(j){return esc(j.title)}).join(', ')+'.</p>'
+'<div class="sp-actions"><a class="btn sec" href="#careers">Open Job Compass</a><a class="btn" href="#match">Take Course Match</a><a class="btn ghost" href="#counselling">Talk to a counsellor</a></div>'
+'<p id="asmsg" class="note-s" role="status"></p></section>'}
function render(){var b=box();if(!b)return;b.innerHTML=mode==='intro'?intro():mode==='results'?results():question();bind()}
function persist(){var data={answers:ans,t:new Date().toISOString()};try{localStorage.setItem(KEY,JSON.stringify(data))}catch(e){}}
function saveRemote(){if(!db())return Promise.resolve(false);var c=TQ.db.cl;return c.auth.getUser().then(function(r){var u=r.data&&r.data.user;if(!u)return false;var sc=A.score(ans);var rk=A.rankCourses(sc,COURSES).slice(0,5);
return c.from('assessment_results').insert({student_id:u.id,version:'v1',answers:ans,scores:sc,recommendations:{courses:rk.map(function(x){return{id:x.id,score:x.score}})}}).then(function(x){if(x.error)throw x.error;return true})})}
function bind(){var b=box();
if(mode==='intro'){var g=$('asgo');if(g)g.onclick=function(){var l=loadLocal();if(l&&l.answers&&mode==='intro'){ans=l.answers}else ans={};i=0;mode='q';render();scrollTo({top:b.offsetTop-80,behavior:'smooth'})};var n=$('asnew');if(n)n.onclick=function(){ans={};i=0;mode='q';persist();render()}}
if(mode==='q'){[].forEach.call(b.querySelectorAll('.opt'),function(o){o.onclick=function(){var s=steps()[i];ans[s.q.id]=s.type==='likert'?o.dataset.v:String(o.dataset.v);persist();[].forEach.call(b.querySelectorAll('.opt'),function(x){x.classList.toggle('on',x===o)});$('asb-next').disabled=false;if(TQ.bumpStep)TQ.bumpStep();}});
var p=$('asb-prev');if(p)p.onclick=function(){if(i>0){i--;render()}};
var nx=$('asb-next');if(nx)nx.onclick=function(){if(i<steps().length-1){i++;render();window.scrollTo({top:b.offsetTop-80,behavior:'smooth'})}else{var cp=A.complete(ans);if(!cp.done){TQ.toast&&TQ.toast('Please answer every question first.','err');return}mode='results';persist();render();saveRemote().then(function(ok){var m=$('asmsg');if(m)m.textContent=ok?'Your results are saved to your profile.':'Results are saved on this device. Sign in to keep them with your profile.'}).catch(function(){var m=$('asmsg');if(m)m.textContent='Results are saved on this device. We could not reach the server.'})}}}
if(mode==='results'){var r=$('asb');b.addEventListener('click',function(e){var c=e.target.closest('[data-cmp]');if(c&&TQ.openCompareCourse)TQ.openCompareCourse(c.dataset.cmp)})}}
TQ.assessPage={html:function(){return '<div id="asb"></div>'},mount:function(){var l=loadLocal();if(l&&l.answers&&A.complete(l.answers).done){ans=l.answers;mode='intro'}else{ans={};mode='intro'}render()}};
TQ.mounts=TQ.mounts||{};TQ.mounts.assess=TQ.assessPage.mount;
})();
TQ.openCompareCourse=function(id){var b=document.createElement('button');b.dataset.c=id;b.hidden=true;document.body.appendChild(b);b.click();b.remove();location.hash='compass'};

if(document.getElementById('asb'))TQ.mounts.assess();
