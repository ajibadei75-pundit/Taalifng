/* Taalif NG | Education budget calculator: pure functions (no DOM, no network). Tested with node. */
(function(root){
var CATS=[['tuition','Tuition and school fees'],['accommodation','Accommodation'],['feeding','Feeding'],['transport','Transportation'],['books','Books and materials'],['other','Other expenses']];
var RES=[['personal','Your own savings'],['family','Family contribution'],['grant','Expected scholarship or grant'],['loan','Expected government or institutional loan']];
function num(v){var n=Number(String(v==null?'':v).replace(/[,\s\u20a6]/g,''));return isFinite(n)&&n>0?n:0}
function months(ms){var n=parseInt(ms,10);return isFinite(n)&&n>=1?Math.min(n,120):0}
function calculate(input){
  var costs={},res={},tc=0,ra=0;
  CATS.forEach(function(c){costs[c[0]]=num(input[c[0]]);tc+=costs[c[0]]});
  RES.forEach(function(r){res[r[0]]=num(input[r[0]]);ra+=res[r[0]]});
  var gap=Math.max(0,tc-ra),surplus=Math.max(0,ra-tc),m=months(input.months);
  var nonTuition=tc-costs.tuition;
  var scen=[
    {id:'as_entered',label:'Your figures as entered',gap:gap},
    {id:'grant_covers_tuition',label:'If a scholarship or grant covers tuition',gap:Math.max(0,nonTuition-ra)},
    {id:'cut_other_costs',label:'If you reduce non-tuition costs by 20%',gap:Math.max(0,tc-(nonTuition*0.2)-ra)}
  ];
  scen.forEach(function(x){x.monthly=m&&x.gap>0?Math.ceil(x.gap/m):0});
  return{totalCost:tc,costs:costs,available:ra,resources:res,gap:gap,surplus:surplus,months:m,monthlyTarget:m&&gap>0?Math.ceil(gap/m):0,fullyFunded:gap===0&&tc>0,scenarios:scen};
}
function validate(input){var m=parseInt(input.months,10);if(!(m>=1&&m<=120))return 'Enter how many months you have until the first payment (1 to 120).';return ''}
var api={CATS:CATS,RES:RES,calculate:calculate,validate:validate,num:num};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.BudgetCore=api;
})(typeof window!=='undefined'?window:globalThis);
