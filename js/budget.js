/* Taalif NG | Education budget calculator screen (student portal). Saves to this browser only. */
(function(){
var $=function(i){return document.getElementById(i)},KEY='tq-budget',C=window.BudgetCore;
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function money(n){return '\u20a6'+Math.round(n).toLocaleString('en-NG')}
function load(){try{return JSON.parse(localStorage.getItem(KEY))||{}}catch(e){return{}}}
function field(n,l,v){return '<label>'+l+'<input inputmode="numeric" name="'+n+'" value="'+esc(v||'')+'" placeholder="0"></label>'}
function html(d){
return '<div class="card bgt-head"><div><h3>Education budget calculator</h3><p class="hint">Estimate what your studies will cost and how much you still need. Enter yearly amounts. Nothing is sent to a server.</p></div></div>'
+'<form id="bgf" class="bgt-form" novalidate><fieldset class="card sp-sec"><legend>What it will cost (per year)</legend><div class="fg">'
+C.CATS.map(function(c){return field(c[0],c[1]+' (\u20a6)',d[c[0]])}).join('')+'</div></fieldset>'
+'<fieldset class="card sp-sec"><legend>What you already have (per year)</legend><div class="fg">'+C.RES.map(function(r){return field(r[0],r[1]+' (\u20a6)',d[r[0]])}).join('')+'</div></fieldset>'
+'<fieldset class="card sp-sec"><legend>When do you need the money?</legend><div class="fg">'+field('months','Months until the first payment is due',d.months)+'</div></fieldset>'
+'<div class="sp-actions"><button class="btn ghost" type="button" id="bgclr">Clear</button><button class="btn" type="submit">Calculate</button></div><p id="bgm" class="note-s" role="status"></p></form><div id="bgr" aria-live="polite"></div>'}
function collect(f){var o={};C.CATS.concat(C.RES).forEach(function(c){o[c[0]]=f.elements[c[0]].value});o.months=f.elements.months.value;return o}
function result(r,inp){var fund=r.fullyFunded;
return '<section class="card bgt-res" aria-label="Results"><h3>Your result</h3><div class="kp">'
+'<div class="k"><b>'+money(r.totalCost)+'</b><span>Total yearly cost</span></div>'
+'<div class="k"><b>'+money(r.available)+'</b><span>Funds you already have</span></div>'
+'<div class="k"><b>'+money(fund?r.surplus:r.gap)+'</b><span>'+(fund?'Surplus':'Funding gap')+'</span></div>'
+'<div class="k"><b>'+(r.monthlyTarget?money(r.monthlyTarget):'\u2014')+'</b><span>Save per month to close the gap</span></div></div>'
+(fund?'<p class="ok-note">Your current funds cover the full yearly cost.</p>':'')
+'<h4 class="rh">Scenarios</h4><ul class="rl">'+r.scenarios.map(function(s){return '<li><span><b>'+esc(s.label)+'</b></span><span class="sc-v">Gap '+money(s.gap)+(s.monthly?' \u00b7 '+money(s.monthly)+'/month':'')+'</span></li>'}).join('')+'</ul>'
+'<h4 class="rh">Next steps</h4><ul class="cl"><li>Check scholarship and grant deadlines in <a href="#grants">Grants</a> and on official portals. Never pay anyone who promises a scholarship.</li><li>Confirm exact fees with your chosen institution, because they change each session.</li><li>Keep your figures in a monthly savings plan and review them each term.</li></ul></section>'}
function mount(){var box=$('bgt');if(!box)return;var d=load();box.innerHTML=html(d);
var f=$('bgf');
f.onsubmit=function(e){e.preventDefault();var inp=collect(f),err=C.validate(inp);
var bad=C.CATS.concat(C.RES).filter(function(c){return String(inp[c[0]]||'').trim()!==''&&C.num(inp[c[0]])===0&&!/^\s*0*\s*$/.test(String(inp[c[0]]))});
if(err){$('bgm').textContent=err;$('bgm').className='note-s sp-err';return}
$('bgm').textContent='';$('bgm').className='note-s';
try{localStorage.setItem(KEY,JSON.stringify(inp))}catch(x){}
var r=C.calculate(inp);$('bgr').innerHTML=result(r,inp);if(bad.length)$('bgm').textContent='Some entries were not valid numbers and were counted as zero.';
if(TQ.toast)TQ.toast('Budget calculated');
$('bgr').scrollIntoView({behavior:'smooth',block:'start'})};
$('bgclr').onclick=function(){try{localStorage.removeItem(KEY)}catch(x){}box.innerHTML=html({});bindClear()};
function bindClear(){var g=$('bgf');if(g)g.onsubmit=f.onsubmit}
if(Object.keys(d).length&&d.months){var r0=C.calculate(d);$('bgr').innerHTML=result(r0,d)}
}
TQ.budgetPage={html:function(){return '<div id="bgt"></div>'},mount:mount};
TQ.openBudget=mount;
})();
