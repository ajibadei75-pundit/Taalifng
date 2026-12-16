/* Taalif NG | Results-based course finder: eligibility logic (pure, tested).
   Credit = A1, B2, B3, C4, C5, C6 (WAEC/NECO/NABTEB). A course is shown as "meets requirements" only when every required subject has a credit.
   JAMB cut-offs are NOT assumed: a school is matched only when its verified minimum score is on record. */
(function(root){
var GRADES=['A1','B2','B3','C4','C5','C6','D7','E8','F9'];
var CREDIT=['A1','B2','B3','C4','C5','C6'];
function isCredit(g){return CREDIT.indexOf(String(g||'').toUpperCase())>-1}
function normalise(results){var o={};Object.keys(results||{}).forEach(function(k){var s=String(k).trim();var g=String(results[k]||'').trim().toUpperCase();if(s&&GRADES.indexOf(g)>-1)o[s]=g});return o}
function credits(res){var c=[];Object.keys(res).forEach(function(s){if(isCredit(res[s]))c.push(s)});return c}
function courseFit(course,res){
  var need=['English','Mathematics'].concat(course.req.filter(function(r){return r!=='English'&&r!=='Mathematics'}));
  need=need.filter(function(v,i,a){return a.indexOf(v)===i});
  var have=credits(res),missing=need.filter(function(s){return have.indexOf(s)<0});
  var status=missing.length===0?'meets':(missing.length<=1?'almost':'not');
  return{id:course.id,name:course.n,field:course.f,status:status,missing:missing,required:need}}
function courseResults(courses,res){var out=courses.map(function(c){return courseFit(c,res)});return{meets:out.filter(function(x){return x.status==='meets'}),almost:out.filter(function(x){return x.status==='almost'}),other:out.filter(function(x){return x.status==='not'})}}
function schoolMatches(schools,opts){
  var state=(opts.state||'').toLowerCase(),score=parseInt(opts.jamb,10),wanted=opts.courseNames||[];
  return (schools||[]).filter(function(s){return s.verified}).filter(function(s){return !state||String(s.state).toLowerCase()===state||state==='any'}).filter(function(s){
    if(s.min_jamb==null)return true;return isFinite(score)&&score>=s.min_jamb}).filter(function(s){
    if(!wanted.length)return true;return (s.programmes||[]).some(function(p){return wanted.some(function(w){return String(p).toLowerCase().indexOf(String(w).toLowerCase())>-1})})})}
function validate(input){var errs=[];var res=normalise(input.results);if(Object.keys(res).length<5)errs.push('Enter at least five subjects with grades.');
var j=parseInt(input.jamb,10);if(input.jamb!==''&&input.jamb!=null&&!(j>=0&&j<=400))errs.push('JAMB score must be between 0 and 400.');
if(!input.state)errs.push('Choose the state you want to study in (or Any state).');return errs}
var api={GRADES:GRADES,isCredit:isCredit,normalise:normalise,courseFit:courseFit,courseResults:courseResults,schoolMatches:schoolMatches,validate:validate};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.FinderCore=api;
})(typeof window!=='undefined'?window:globalThis);
