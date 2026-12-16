/* Taalif NG | Ability and interest assessment: questions, scoring, course ranking, job and skill matching.
   Pure functions, no DOM or network. Results are guidance, not a diagnosis or a guaranteed measure of ability. */
(function(root){
var DIMS={logic:'Logical reasoning',numeric:'Numerical reasoning',verbal:'Verbal and writing',science:'Scientific thinking',creative:'Creative thinking',practical:'Practical and technical',leadership:'Leadership and organising',people:'Helping and communicating with people'};
var Q=[
{id:'q1',d:'logic',t:'I enjoy working out the rule behind a pattern or puzzle.'},
{id:'q2',d:'logic',t:'I can spot the flaw in an argument quickly.'},
{id:'q3',d:'logic',t:'I plan the steps of a task before I start it.'},
{id:'q4',d:'numeric',t:'I am comfortable working with percentages and ratios.'},
{id:'q5',d:'numeric',t:'I like using numbers to make a decision.'},
{id:'q6',d:'numeric',t:'I can check a calculation for mistakes without a calculator.'},
{id:'q7',d:'verbal',t:'I enjoy reading long texts and summarising them.'},
{id:'q8',d:'verbal',t:'I can explain a complex idea simply in writing.'},
{id:'q9',d:'verbal',t:'I find it easy to present my ideas to a group.'},
{id:'q10',d:'science',t:'I like asking why things happen in nature or the body.'},
{id:'q11',d:'science',t:'I enjoy experiments and careful observation.'},
{id:'q12',d:'science',t:'I want to understand how medicines, food or materials work.'},
{id:'q13',d:'creative',t:'I often come up with new ideas or designs.'},
{id:'q14',d:'creative',t:'I enjoy drawing, designing, writing stories or making things look good.'},
{id:'q15',d:'creative',t:'I like finding unusual solutions to problems.'},
{id:'q16',d:'practical',t:'I like taking things apart to see how they work.'},
{id:'q17',d:'practical',t:'I am happy working with tools, machines or on a site.'},
{id:'q18',d:'practical',t:'I enjoy learning software or gadgets quickly.'},
{id:'q19',d:'leadership',t:'People often ask me to lead a group or a project.'},
{id:'q20',d:'leadership',t:'I like setting goals and keeping a team on track.'},
{id:'q21',d:'leadership',t:'I am comfortable making decisions when others hesitate.'},
{id:'q22',d:'people',t:'I notice when someone is upset and I want to help.'},
{id:'q23',d:'people',t:'I enjoy teaching or explaining things to others.'},
{id:'q24',d:'people',t:'I like working closely with people to solve their problems.'}];
var LIKERT=[['1','Strongly disagree'],['2','Disagree'],['3','Neutral'],['4','Agree'],['5','Strongly agree']];
var SCEN=[{id:'s1',t:'Your group has a project due tomorrow and two members disagree about the plan. What do you do first?',o:[['logic','Check each plan against the requirements'],['people','Talk to each member to understand their concern'],['leadership','Propose a decision and assign roles'],['creative','Suggest a third option that combines both']]},
{id:'s2',t:'You are given a set of data on school results. What interests you most?',o:[['numeric','Calculating the averages and trends'],['science','Finding out what causes the differences'],['verbal','Writing a short report for parents'],['practical','Building a simple chart or tool to show it']]},
{id:'s3',t:'Which school day would you enjoy most?',o:[['practical','A workshop or lab practical'],['verbal','A debate or presentation'],['people','Helping a classmate who is struggling'],['creative','Designing a poster or project']]}];
var MAPTAG={logic:{math:1,tech:1},numeric:{math:1,business:1},verbal:{write:1},science:{sci:1,health:1,nature:1},creative:{creative:1,write:1},practical:{build:1,nature:1,tech:1},leadership:{lead:1,business:1},people:{people:1,health:1,faith:1}};
function clamp(n){return Math.max(0,Math.min(100,n))}
function score(answers){
  var sums={},cnt={};Object.keys(DIMS).forEach(function(k){sums[k]=0;cnt[k]=0});
  Q.forEach(function(q){var v=parseInt(answers[q.id],10);if(v>=1&&v<=5){sums[q.d]+=v;cnt[q.d]++}});
  var s={};Object.keys(DIMS).forEach(function(k){s[k]=cnt[k]?Math.round(clamp((sums[k]/cnt[k]-1)/4*100)):null});
  SCEN.forEach(function(sc){var a=answers[sc.id];if(a===undefined||a===null||a==='')return;var i=parseInt(a,10);if(!(i>=0&&i<sc.o.length))return;var d=sc.o[i][0];s[d]=clamp((s[d]||0)+15)});
  return s;
}
function complete(answers){var miss=Q.filter(function(q){return !(parseInt(answers[q.id],10)>=1)}).length+SCEN.filter(function(sc){return answers[sc.id]===undefined||answers[sc.id]===null||answers[sc.id]===''}).length;return{done:miss===0,missing:miss}}
function tagScores(s){var t={},w={};Object.keys(MAPTAG).forEach(function(d){if(s[d]==null)return;Object.keys(MAPTAG[d]).forEach(function(tag){t[tag]=(t[tag]||0)+s[d];w[tag]=(w[tag]||0)+1})});Object.keys(t).forEach(function(k){t[k]=t[k]/w[k]});return t}
function rankCourses(s,courses){var t=tagScores(s);return courses.map(function(c){var v=c.tags.map(function(x){return t[x]==null?0:t[x]});var avg=v.reduce(function(a,b){return a+b},0)/c.tags.length;return{id:c.id,n:c.n,f:c.f,score:Math.round(avg)}}).sort(function(a,b){return b.score-a.score})}
function strengths(s){return Object.keys(s).filter(function(k){return s[k]!=null}).sort(function(a,b){return s[b]-s[a]}).map(function(k){return{key:k,label:DIMS[k],score:s[k]}})}
function jobsFor(ranked,courses){var out={};ranked.slice(0,8).forEach(function(r){var c=courses.filter(function(x){return x.id===r.id})[0];if(!c)return;c.careers.forEach(function(j){if(!out[j])out[j]={title:j,courses:[],fit:0};out[j].courses.push(c.n);out[j].fit=Math.max(out[j].fit,r.score)})});return Object.keys(out).map(function(k){return out[k]}).sort(function(a,b){return b.fit-a.fit})}
var SKILLMAP={logic:['Microsoft Excel','Introduction to data analysis and digital careers'],numeric:['Microsoft Excel','Introduction to data analysis and digital careers'],verbal:['Microsoft Word','Email and professional communication'],science:['Introduction to data analysis and digital careers','Internet research and information literacy'],creative:['Microsoft PowerPoint','Digital productivity'],practical:['Computer operating systems and file management','Computer appreciation and digital literacy'],leadership:['Digital collaboration tools','Leadership and teamwork'],people:['Email and professional communication','Communication skills']};
function skillPlan(s,course){var st=strengths(s),top=st.slice(0,3).map(function(x){return x.key});var weak=st.slice(-2).map(function(x){return x.key});
var rec={},need=[];top.forEach(function(d){(SKILLMAP[d]||[]).forEach(function(k){rec[k]=(rec[k]||0)+1})});
if(course){course.skills.forEach(function(k){var hit=top.some(function(d){return (MAPTAG[d]&&course.tags.some(function(t){return MAPTAG[d][t]}))});need.push({skill:k,ready:hit})})}
return{strongest:st.slice(0,3),developing:st.slice(-2).reverse(),academy:Object.keys(rec).sort(function(a,b){return rec[b]-rec[a]}),courseSkills:need,weakest:weak}}
var api={DIMS:DIMS,QUESTIONS:Q,LIKERT:LIKERT,SCENARIOS:SCEN,score:score,complete:complete,rankCourses:rankCourses,strengths:strengths,jobsFor:jobsFor,skillPlan:skillPlan};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.AssessCore=api;
})(typeof window!=='undefined'?window:globalThis);
