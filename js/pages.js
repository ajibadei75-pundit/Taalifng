/* Taalif NG | Page navigation: the public site is organised into four pages with buttons, keyboard arrows and deep links. */
(function(){
var PAGES=[
 {id:'home',label:'Home',icon:'i-home',secs:['showcase','start','audiences','programmes','modules','apply']},
 {id:'learn',label:'Learn',icon:'i-book',secs:['assess','match','compass','careers','finder','cbt','resources']},
 {id:'support',label:'Support',icon:'i-heart',secs:['grants','counselling','partners','gallery','voices']},
 {id:'about',label:'About',icon:'i-info',secs:['about','impact','accountability','team','faq','contact']}];
var ALL={};PAGES.forEach(function(p,i){p.secs.forEach(function(s){ALL[s]=i})});
var cur=0,bar,body;
function sec(id){return document.getElementById(id)}
function pageOf(id){var el=sec(id),n=el;while(n&&n.nodeType===1){if(n.id&&ALL[n.id]!==undefined)return ALL[n.id];n=n.parentElement}return ALL[id]}
function heroOn(on){[].forEach.call(document.querySelectorAll('.hero,.trust'),function(e){e.hidden=!on})}
function show(i,opts){opts=opts||{};if(i<0)i=PAGES.length-1;if(i>=PAGES.length)i=0;cur=i;
  var p=PAGES[i],wrap=document.getElementById('site');
  PAGES.forEach(function(pg){pg.secs.forEach(function(s){var el=sec(s);if(el)el.hidden=(pg!==p)||el.dataset.empty==='1'})});
  heroOn(p.id==='home');
  [].forEach.call(bar.querySelectorAll('[data-pg]'),function(b,k){var on=k===i;b.setAttribute('aria-current',on?'page':'false');b.classList.toggle('on',on)});
  var pr=bar.querySelector('.pg-fill');if(pr)pr.style.width=((i+1)/PAGES.length*100)+'%';
  var cnt=bar.querySelector('.pg-count');if(cnt)cnt.textContent='Page '+(i+1)+' of '+PAGES.length+': '+p.label;
  var pv=bar.querySelector('[data-prev]'),nx=bar.querySelector('[data-next]');
  if(pv)pv.innerHTML='<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><use href="#i-left"/></svg><span>'+PAGES[(i+PAGES.length-1)%PAGES.length].label+'</span>';
  if(nx)nx.innerHTML='<span>'+PAGES[(i+1)%PAGES.length].label+'</span><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><use href="#i-right"/></svg>';
  if(!opts.keepHash&&p.id!==(location.hash.slice(1)||'')&&!sec((location.hash||'').slice(1))){history.replaceState(null,'','#'+p.id)}
  if(opts.anchor){var t=sec(opts.anchor);if(t)setTimeout(function(){t.scrollIntoView({behavior:'smooth',block:'start'});t.focus&&t.setAttribute('tabindex','-1')},30)}
  else if(!opts.silent)window.scrollTo({top:0,behavior:'smooth'});
  if(TQ.toast&&opts.announce)TQ.toast('Now on '+p.label);
  var f=sec(p.secs[0]);if(f)f.classList.remove('pg-in');void 0;requestAnimationFrame(function(){p.secs.forEach(function(s){var e=sec(s);if(e&&!e.hidden)e.classList.add('pg-in')})});
}
function build(){var head=document.querySelector('header');if(!head||document.getElementById('pgbar'))return;
 bar=document.createElement('div');bar.id='pgbar';bar.className='pgbar';bar.setAttribute('role','navigation');bar.setAttribute('aria-label','Pages');
 bar.innerHTML='<div class="pg-in-wrap wrap"><button type="button" class="pg-arrow" data-prev aria-label="Previous page"></button><div class="pg-tabs" role="tablist">'+PAGES.map(function(p,i){return '<button type="button" role="tab" class="pg-tab" data-pg="'+i+'" aria-selected="false"><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><use href="#'+p.icon+'"/></svg><span>'+p.label+'</span></button>'}).join('')+'</div><button type="button" class="pg-arrow" data-next aria-label="Next page"></button></div><div class="pg-meta wrap"><span class="pg-count"></span><div class="pg-track" aria-hidden="true"><span class="pg-fill"></span></div></div>';
 head.insertAdjacentElement('afterend',bar);
 bar.addEventListener('click',function(e){var t=e.target.closest('[data-pg],[data-prev],[data-next]');if(!t)return;
  if(t.hasAttribute('data-pg'))show(+t.dataset.pg);else if(t.hasAttribute('data-prev'))show(cur-1);else show(cur+1)});
 bar.addEventListener('keydown',function(e){if(e.key==='ArrowRight'&&e.target.closest('.pg-tabs')){show(cur+1);bar.querySelectorAll('.pg-tab')[cur].focus();e.preventDefault()}if(e.key==='ArrowLeft'&&e.target.closest('.pg-tabs')){show(cur-1);bar.querySelectorAll('.pg-tab')[cur].focus();e.preventDefault()}});
}
function route(){var h=(location.hash||'').slice(1);if(!h){show(0,{silent:true,keepHash:true});return}
 var pi=PAGES.findIndex(function(p){return p.id===h});if(pi>-1){show(pi,{silent:true,keepHash:true});return}
 var sp=pageOf(h);if(sp!==undefined){show(sp,{anchor:h,keepHash:true});return}}
/* intercept in-page links so they switch page first */
document.addEventListener('click',function(e){var a=e.target.closest('a[href^="#"]');if(!a)return;var id=a.getAttribute('href').slice(1);if(!id||id==='top'||id==='login'||id==='portal')return;
 var pi=PAGES.findIndex(function(p){return p.id===id});
 if(pi>-1){e.preventDefault();show(pi,{announce:false});history.replaceState(null,'','#'+id);return}
 var p2=pageOf(id);if(p2===undefined||!sec(id))return;e.preventDefault();show(p2,{anchor:id});history.replaceState(null,'','#'+id)});
document.addEventListener('keydown',function(e){if(/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)||document.querySelector('dialog[open]')||(document.body.classList.contains('inportal')))return;if(e.key==='ArrowRight'&&e.altKey){show(cur+1,{announce:true});e.preventDefault()}if(e.key==='ArrowLeft'&&e.altKey){show(cur-1);e.preventDefault()}});
addEventListener('hashchange',route);
function init(){build();route()}
if(document.readyState!=='loading')init();else document.addEventListener('DOMContentLoaded',init);
window.TQPages={show:show,pages:PAGES};
})();
