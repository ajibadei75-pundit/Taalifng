/* Taalif NG | Bulk question import: CSV parsing and validation (pure functions, tested). */
(function(root){
var HEADERS=['subject','topic','difficulty','question','option_a','option_b','option_c','option_d','answer','explanation'];
var DIFF=['easy','medium','hard'];
function parseCSV(text){
  var rows=[],row=[],cur='',q=false,s=String(text||'').replace(/^\uFEFF/,'');
  for(var i=0;i<s.length;i++){var c=s[i];
    if(q){if(c==='"'){if(s[i+1]==='"'){cur+='"';i++}else q=false}else cur+=c}
    else if(c==='"')q=true;
    else if(c===','){row.push(cur);cur=''}
    else if(c==='\n'||c==='\r'){if(c==='\r'&&s[i+1]==='\n')i++;row.push(cur);cur='';if(row.some(function(x){return x.trim()!==''}))rows.push(row);row=[]}
    else cur+=c}
  row.push(cur);if(row.some(function(x){return x.trim()!==''}))rows.push(row);
  return rows}
function validate(rows){
  if(!rows.length)return{ok:[],bad:[],error:'The file is empty.'};
  var head=rows[0].map(function(h){return h.trim().toLowerCase()});
  var missing=HEADERS.filter(function(h){return head.indexOf(h)<0});
  if(missing.length)return{ok:[],bad:[],error:'Missing column(s): '+missing.join(', ')+'. Use the template.'};
  var idx={};HEADERS.forEach(function(h){idx[h]=head.indexOf(h)});
  var data=rows.slice(1);if(data.length>500)return{ok:[],bad:[],error:'Import at most 500 questions at a time. This file has '+data.length+'.'};
  var ok=[],bad=[];
  data.forEach(function(r,k){var line=k+2,g=function(h){return (r[idx[h]]||'').trim()};
    var errs=[];var subject=g('subject'),topic=g('topic')||'General',question=g('question'),ans=g('answer').toUpperCase(),expl=g('explanation'),diff=(g('difficulty')||'medium').toLowerCase();
    if(subject.length<2||subject.length>60)errs.push('subject must be 2 to 60 characters');
    if(question.length<5||question.length>1000)errs.push('question must be 5 to 1000 characters');
    if(DIFF.indexOf(diff)<0)errs.push('difficulty must be easy, medium or hard');
    var opts=['A','B','C','D'].map(function(L){return g('option_'+L.toLowerCase())});
    var filled=opts.map(function(o,j){return o?j:-1}).filter(function(j){return j>=0});
    if(filled.length<2)errs.push('at least two options are needed');
    if(opts.some(function(o){return o.length>300}))errs.push('options must be 300 characters or fewer');
    var ai=['A','B','C','D'].indexOf(ans);
    if(ai<0)errs.push('answer must be A, B, C or D');
    else if(!opts[ai])errs.push('the answer letter points to an empty option');
    if(expl.length>1000)errs.push('explanation must be 1000 characters or fewer');
    if(errs.length)bad.push({line:line,errors:errs,question:question.slice(0,80)});
    else ok.push({subject:subject,topic:topic.slice(0,60),question:question,options:filled.map(function(j){return opts[j]}),answer_index:filled.indexOf(ai),explanation:expl||null,difficulty:diff,status:'published'});
  });
  return{ok:ok,bad:bad,error:''}}
function template(){return HEADERS.join(',')+'\nMathematics,Algebra,easy,"Solve for x: 2x + 6 = 14",3,4,5,8,B,"2x = 8, so x = 4."\nEnglish,Vocabulary,easy,"Choose the antonym of ancient.",old,modern,early,former,B,"Ancient means very old."\n'}
var api={HEADERS:HEADERS,parseCSV:parseCSV,validate:validate,template:template};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.BulkCore=api;
})(typeof window!=='undefined'?window:globalThis);
