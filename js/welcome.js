/* Taalif NG | Welcome screen: a short animated introduction on the first visit. Skippable, keyboard friendly, shown once per browser. */
(function(){
var KEY='tq-welcome-v1';
function seen(){try{return localStorage.getItem(KEY)==='1'}catch(e){return false}}
function done(){try{localStorage.setItem(KEY,'1')}catch(e){}}
function show(){if(seen()||location.hash.indexOf('login')>-1||location.hash.indexOf('portal')>-1)return;
var d=document.createElement('dialog');d.id='welcome';d.className='welcome';d.setAttribute('aria-labelledby','wel-t');
d.innerHTML='<div class="wel-in"><svg class="wel-logo" viewBox="0 0 40 40" aria-hidden="true"><use href="#lg"/></svg><p class="wel-k">Welcome to</p><h2 id="wel-t">Taalif NG</h2><p class="wel-p">Learning. Empowering. Transforming.</p><p class="wel-s">Find your strengths, choose a course, plan how to pay for it and practise for your exams. You can start without an account.</p><div class="wel-a"><a class="btn" href="#start" id="welgo">Start here</a><button class="btn ghost" type="button" id="welskip">Skip for now</button></div></div>';
document.body.appendChild(d);
var close=function(){done();d.classList.add('out');setTimeout(function(){d.close();d.remove()},250)};
d.addEventListener('cancel',function(e){e.preventDefault();close()});
document.getElementById('welskip').onclick=close;document.getElementById('welgo').onclick=close;
try{d.showModal();}catch(e){d.setAttribute('open','')}
setTimeout(function(){var b=document.getElementById('welgo');if(b)b.focus()},50);}
if(document.readyState==='complete')setTimeout(show,700);else addEventListener('load',function(){setTimeout(show,700)});
})();
