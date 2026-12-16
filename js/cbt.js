/* Taalif NG | CBT practice: timed multiple-choice practice with review, topic analysis and saved attempts. Practice items written for Taalif; mock scores are not official results. */
(function(){
var $=function(i){return document.getElementById(i)};
var BANK={
Mathematics:[
{t:'Algebra',q:'Solve for x: 2x + 6 = 14',o:['3','4','5','8'],a:1,e:'2x = 8, so x = 4.'},
{t:'Algebra',q:'Solve for x: 3x - 2 = 10',o:['2','3','4','6'],a:2,e:'3x = 12, so x = 4.'},
{t:'Percentages',q:'What is 25% of 240?',o:['40','50','60','80'],a:2,e:'240 x 0.25 = 60.'},
{t:'Indices',q:'Evaluate 3^2 + 4^2',o:['14','25','49','7'],a:1,e:'9 + 16 = 25.'},
{t:'Fractions',q:'Simplify 12/18',o:['2/3','3/4','4/6','6/9'],a:0,e:'Divide top and bottom by 6: 2/3.'},
{t:'Speed',q:'A car travels 120 km in 2 hours. What is its average speed?',o:['40 km/h','60 km/h','80 km/h','240 km/h'],a:1,e:'Speed = distance / time = 120 / 2 = 60 km/h.'},
{t:'Mensuration',q:'What is the area of a rectangle 8 cm by 5 cm?',o:['13 cm2','26 cm2','40 cm2','80 cm2'],a:2,e:'Area = length x width = 8 x 5 = 40 cm2.'},
{t:'Factorial',q:'What is 5! divided by 3!?',o:['5','10','20','60'],a:2,e:'5! = 120 and 3! = 6, so 120 / 6 = 20.'}],
English:[
{t:'Grammar',q:'Choose the correct word: She ___ to school every day.',o:['go','goes','going','gone'],a:1,e:'With she, add -es to the verb in the simple present: goes.'},
{t:'Vocabulary',q:'Choose the antonym of "ancient".',o:['old','modern','early','former'],a:1,e:'Ancient means very old; modern is its opposite.'},
{t:'Vocabulary',q:'Choose the synonym of "brief".',o:['long','short','heavy','bright'],a:1,e:'Brief means short in length or duration.'},
{t:'Spelling',q:'Which word is spelt correctly?',o:['neccessary','necesary','necessary','neccesary'],a:2,e:'Necessary has one c, two s and no double c.'},
{t:'Plurals',q:'What is the plural of "criterion"?',o:['criterions','criteria','criterias','criterium'],a:1,e:'Criterion is a Greek-origin noun; its plural is criteria.'},
{t:'Idioms',q:'What does "break the ice" mean?',o:['to start a conversation in a friendly way','to damage something','to feel very cold','to end a relationship'],a:0,e:'Break the ice means to make people feel comfortable and start talking.'},
{t:'Tenses',q:'He ___ his homework already.',o:['finish','finished','has finished','finishing'],a:2,e:'Already with a finished action points to the present perfect: has finished.'},
{t:'Voice',q:'Change to passive: "The teacher marked the scripts."',o:['The scripts were marked by the teacher.','The scripts marked the teacher.','The teacher was marked by the scripts.','The scripts have marked the teacher.'],a:0,e:'Object becomes subject, and the verb becomes was/were + past participle.'}]};
var S={sub:'',i:0,ans:{},flag:{},start:0,left:0,timer:null,mode:'pick',qs:[],res:null};
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function fmt(s){s=Math.max(0,s);return String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0')}
function box(){return $('cbb')}
function pick(){return '<section class="card cbt-pick"><span class="kicker">CBT practice</span><h3>Practise under exam conditions</h3><p>Choose a subject. The time limit is set by your exam administrator, and the test shows a clock, a question map and a review at the end. Your score and topic results are saved to your profile when you are signed in.</p><div class="cbt-subj">'+Object.keys(BANK).map(function(k){return '<button type="button" class="subj" data-sub="'+k+'"><b>'+k+'</b><span>'+BANK[k].length+' questions</span></button>'}).join('')+'</div><p class="note-s">These are Taalif practice questions. They are not official JAMB, WAEC or NECO papers, and the scores are not official results.</p></section>'}
function exam(){var q=S.qs[S.i],n=S.qs.length,answered=Object.keys(S.ans).length;
return '<div class="cbt-top"><b>'+esc(S.sub)+'</b><span class="clock" id="clk" aria-live="off">'+fmt(S.left)+'</span><span>'+answered+' of '+n+' answered</span></div><div class="rbar"><b style="width:'+Math.round(answered/n*100)+'%"></b></div>'
+'<div class="cbt-body"><section class="card cbt-q" aria-live="polite"><p class="hint">Question '+(S.i+1)+' of '+n+' &middot; '+esc(q.t)+'</p><h3>'+esc(q.q)+'</h3><div class="cbt-opts">'+q.o.map(function(o,k){return '<button type="button" class="cbt-o'+(S.ans[S.i]===k?' on':'')+'" data-o="'+k+'" aria-pressed="'+(S.ans[S.i]===k)+'"><b>'+'ABCD'[k]+'</b><span>'+esc(o)+'</span></button>'}).join('')+'</div>'
+'<div class="sp-actions"><button class="btn ghost" type="button" id="cprev"'+(S.i===0?' disabled':'')+'>Previous</button><button class="mini" type="button" id="cflag" aria-pressed="'+!!S.flag[S.i]+'">'+(S.flag[S.i]?'Unmark review':'Mark for review')+'</button><button class="btn" type="button" id="cnext"'+(S.i===n-1?' disabled':'')+'>Next</button></div></section>'
+'<aside class="card cbt-map" aria-label="Question map"><h4 class="rh">Question map</h4><div class="map">'+S.qs.map(function(_,k){var c=(S.ans[k]!==undefined?'done ':'')+(S.flag[k]?'flag ':'')+(k===S.i?'cur':'');return '<button type="button" class="'+c+'" data-go="'+k+'" aria-label="Question '+(k+1)+'">'+(k+1)+'</button>'}).join('')+'</div><p class="note-s">Grey: not answered. Teal: answered. Gold: marked for review.</p><button class="btn sec w100" type="button" id="csub">Submit test</button></aside></div>'}
function report(){var r=S.res;
return '<section class="card cbt-rep"><span class="kicker">Result</span><h3>'+r.pct+'%</h3><p>'+r.correct+' of '+r.total+' correct in '+esc(S.sub)+', time used '+fmt(r.secs)+'.</p>'
+'<h4 class="rh">By topic</h4><ul class="bars">'+Object.keys(r.topics).map(function(t){var v=r.topics[t];return '<li><span>'+esc(t)+' ('+v.c+'/'+v.n+')</span><div class="rbar sm"><b style="width:'+Math.round(v.c/v.n*100)+'%"></b></div></li>'}).join('')+'</ul>'
+'<h4 class="rh">Review</h4>'+S.qs.map(function(q,k){var ok=S.ans[k]===q.a,skipped=S.ans[k]===undefined;return '<div class="rv '+(ok?'ok':skipped?'skip':'no')+'"><p><b>'+(k+1)+'. '+esc(q.q)+'</b></p><p>Your answer: '+(skipped?'not answered':esc(q.o[S.ans[k]]))+' &middot; Correct: '+esc(q.o[q.a])+'</p><p class="note-s">'+esc(q.e)+'</p></div>'}).join('')
+'<div class="sp-actions"><button class="btn" type="button" id="cagain">Practise again</button><a class="btn ghost" href="#match">Course Match</a></div><p id="cmsg" class="note-s" role="status"></p></section>'}
function render(){var b=box();if(!b)return;b.innerHTML=S.mode==='pick'?pick():S.mode==='exam'?exam():report();bind()}
function tick(){clearInterval(S.timer);S.timer=setInterval(function(){S.left--;var c=$('clk');if(c)c.textContent=fmt(S.left);if(S.left<=0){clearInterval(S.timer);submit(true)}},1000)}
var SET={};
function start(sub){var st=SET[sub],all=BANK[sub]||[],mpq=st?Number(st.minutes_per_question):1.5,cnt=st?Math.min(st.question_count,all.length):all.length;
S.sub=sub;S.qs=all.slice(0,Math.max(1,cnt));S.i=0;S.ans={};S.flag={};S.mode='exam';S.limit=Math.round(S.qs.length*mpq*60);S.left=S.limit;S.start=Date.now();render();tick()}
function submit(auto){clearInterval(S.timer);var c=0,topics={};S.qs.forEach(function(q,k){topics[q.t]=topics[q.t]||{c:0,n:0};topics[q.t].n++;if(S.ans[k]===q.a){c++;topics[q.t].c++}});
var secs=Math.round((Date.now()-S.start)/1000);S.res={correct:c,total:S.qs.length,pct:Math.round(c/S.qs.length*100),secs:Math.min(secs,S.limit||secs),topics:topics};S.mode='report';render();
if(TQ.db&&TQ.db.on){saveRemote(S.res).then(function(){var m=$('cmsg');if(m)m.textContent='Saved to your profile.'}).catch(function(){var m=$('cmsg');if(m)m.textContent='Could not save to your profile. Your result is shown here.'})}else{var m=$('cmsg');if(m)m.textContent='Sign in to save this result to your profile.'}
if(auto&&TQ.toast)TQ.toast('Time is up. Your test was submitted.','err')}
function saveRemote(r){var c=TQ.db.cl;return c.auth.getUser().then(function(u){var id=u.data&&u.data.user&&u.data.user.id;if(!id)throw new Error('signed out');return c.from('cbt_attempts').insert({student_id:id,subject:S.sub,total:r.total,correct:r.correct,seconds_used:r.secs,topics:r.topics}).then(function(x){if(x.error)throw x.error})})}
function bind(){var b=box();if(S.mode==='pick'){[].forEach.call(b.querySelectorAll('[data-sub]'),function(x){x.onclick=function(){start(x.dataset.sub)}})}
if(S.mode==='exam'){[].forEach.call(b.querySelectorAll('[data-o]'),function(x){x.onclick=function(){S.ans[S.i]=+x.dataset.o;render()}});
[].forEach.call(b.querySelectorAll('[data-go]'),function(x){x.onclick=function(){S.i=+x.dataset.go;render()}});
var p=$('cprev');if(p)p.onclick=function(){if(S.i>0){S.i--;render()}};var n=$('cnext');if(n)n.onclick=function(){if(S.i<S.qs.length-1){S.i++;render()}};
var f=$('cflag');if(f)f.onclick=function(){S.flag[S.i]=!S.flag[S.i];render()};
var s=$('csub');if(s)s.onclick=function(){var left=S.qs.length-Object.keys(S.ans).length;if(left>0&&!confirm('You have '+left+' unanswered question(s). Submit anyway?'))return;submit(false)};
document.onkeydown=function(e){if(S.mode!=='exam'||/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName))return;var k=parseInt(e.key,10);if(k>=1&&k<=4&&S.qs[S.i]&&k-1<S.qs[S.i].o.length){S.ans[S.i]=k-1;render()}if(e.key==='ArrowRight'&&S.i<S.qs.length-1){S.i++;render()}if(e.key==='ArrowLeft'&&S.i>0){S.i--;render()}}}
else document.onkeydown=null;
if(S.mode==='report'){var g=$('cagain');if(g)g.onclick=function(){S.mode='pick';render()}}}
function loadLive(){if(!(TQ.db&&TQ.db.on))return Promise.resolve();TQ.db.cl.from('cbt_settings').select('*').then(function(r){(r.data||[]).forEach(function(x){SET[x.subject]=x})}).catch(function(){});return TQ.db.cl.from('cbt_questions').select('subject,topic,question,options,answer_index,explanation').eq('status','published').order('created_at',{ascending:true}).then(function(r){
  if(r.error||!r.data||!r.data.length)return;var g={};r.data.forEach(function(x){(g[x.subject]=g[x.subject]||[]).push({t:x.topic,q:x.question,o:x.options,a:x.answer_index,e:x.explanation||''})});
  Object.keys(BANK).forEach(function(k){delete BANK[k]});Object.keys(g).forEach(function(k){BANK[k]=g[k]})}).catch(function(){})}
TQ.mounts=TQ.mounts||{};TQ.mounts.cbt=function(){S.mode='pick';render();loadLive().then(function(){if(S.mode==='pick')render()})};
TQ.cbtPage={html:function(){return '<div id="cbb"></div>'}};
if(document.getElementById('cbb'))TQ.mounts.cbt();
window.addEventListener('hashchange',function(){if(S.mode==='exam'&&location.hash.indexOf('cbt')<0){clearInterval(S.timer)}});
})();
