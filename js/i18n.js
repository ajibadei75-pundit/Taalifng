/* Taalif NG | Language support: English (en), Hausa (ha), Yoruba (yo).
   Covers navigation, the hero, the Start Here section and main buttons. Longer content stays in English until reviewed by a native speaker. */
(function(){
var D={
en:{nav_about:'About',nav_programmes:'Programmes',nav_assess:'Assessment',nav_match:'Course Match',nav_compass:'Compass',nav_careers:'Careers',nav_cbt:'CBT practice',nav_grants:'Grants',nav_counsel:'Counselling',nav_resources:'Resources',nav_contact:'Contact',nav_login:'Log in',
hero_title:'Learning that moves teachers and students forward.',hero_sub:'Assessments, course guidance, career paths, CBT practice and counselling, in one account.',btn_browse:'Browse programmes',btn_partner:'Partner with us',
start_kicker:'Start here',start_title:'Three steps to your next step',start_sub:'You can begin without an account. Sign in to save your results.',
st1:'Discover your strengths',st1d:'An 8-minute assessment of how you think and what you enjoy.',st2:'Choose a course',st2d:'Compare courses, see careers and the subjects each one needs.',st3:'Practise for your exams',st3d:'Timed CBT practice with a review and topic results.',
theme_night:'Night',theme_day:'Day',lang_label:'Language',remind_on:'Turn on reminders',remind_off:'Reminders on'},
ha:{nav_about:'Game da mu',nav_programmes:'Shirye-shirye',nav_assess:'Kima',nav_match:'Zabar Kwas',nav_compass:'Jagora',nav_careers:'Sana\'o\'i',nav_cbt:'Gwajin CBT',nav_grants:'Tallafi',nav_counsel:'Shawara',nav_resources:'Albarkatu',nav_contact:'Tuntuba',nav_login:'Shiga',
hero_title:'Koyo wanda ke ciyar da malamai da dalibai gaba.',hero_sub:'Kima, jagorar kwas, hanyoyin sana\'a, gwajin CBT da shawara, a asusu guda.',btn_browse:'Duba shirye-shirye',btn_partner:'Yi hadin gwiwa da mu',
start_kicker:'Fara a nan',start_title:'Matakai uku zuwa mataki na gaba',start_sub:'Zaka iya farawa ba tare da asusu ba. Shiga don adana sakamakonka.',
st1:'Gano karfinka',st1d:'Kima na minti 8 kan yadda kake tunani da abin da kake so.',st2:'Zabi kwas',st2d:'Kwatanta kwasa-kwasai, ga sana\'o\'i da darussan da kowanne ke bukata.',st3:'Yi atisaye don jarrabawarka',st3d:'Gwajin CBT da lokaci, tare da bita da sakamakon batutuwa.',
theme_night:'Dare',theme_day:'Rana',lang_label:'Harshe',remind_on:'Kunna tunatarwa',remind_off:'Tunatarwa a kunne'},
yo:{nav_about:'Nipa wa',nav_programmes:'Awọn eto',nav_assess:'Igbelewọn',nav_match:'Yiyan Ẹkọ',nav_compass:'Ẹ̀rọ Ìtọ́sọ́nà',nav_careers:'Iṣẹ́',nav_cbt:'Ìdánwò CBT',nav_grants:'Ẹ̀bùn',nav_counsel:'Ìmọ̀ràn',nav_resources:'Ohun èlò',nav_contact:'Kan si wa',nav_login:'Wọlé',
hero_title:'Ẹ̀kọ́ tí ń gbé olùkọ́ àti akẹ́kọ̀ọ́ síwájú.',hero_sub:'Ìgbelewọn, ìtọ́sọ́nà ẹ̀kọ́, ọ̀nà iṣẹ́, ìdánwò CBT àti ìmọ̀ràn, nínú àkáǹtì kan.',btn_browse:'Wo àwọn eto',btn_partner:'Bá wa ṣiṣẹ́',
start_kicker:'Bẹ̀rẹ̀ níbí',start_title:'Ìgbésẹ̀ mẹ́ta sí ìgbésẹ̀ tí ó tẹ̀lé',start_sub:'O lè bẹ̀rẹ̀ láìsí àkáǹtì. Wọlé láti fi èsì rẹ pamọ́.',
st1:'Ṣàwárí agbára rẹ',st1d:'Ìgbelewọn iṣẹ́jú 8 nípa bí o ṣe ń ronú àti ohun tí o fẹ́ràn.',st2:'Yan ẹ̀kọ́',st2d:'Ṣe àfiwé àwọn ẹ̀kọ́, wo iṣẹ́ àti àwọn ẹ̀kọ́ tí ẹ̀kọ́ kọ̀ọ̀kan nílò.',st3:'Ṣe ìdánwò fún ìdánwò rẹ',st3d:'Ìdánwò CBT pẹ̀lú àkókò, àtúnyẹ̀wò àti èsì ẹ̀ka.',
theme_night:'Alẹ́',theme_day:'Ọ̀sán',lang_label:'Èdè',remind_on:'Tan ìrántí',remind_off:'Ìrántí wà lórí'}};
var NAMES={en:'English',ha:'Hausa',yo:'Yorùbá'};
var cur='en';try{cur=localStorage.getItem('tq-lang')||(navigator.language||'en').slice(0,2);}catch(e){}
if(!D[cur])cur='en';
function t(k){return (D[cur]&&D[cur][k])||D.en[k]||k}
function apply(){document.documentElement.lang=cur;[].forEach.call(document.querySelectorAll('[data-i18n]'),function(el){el.textContent=t(el.getAttribute('data-i18n'))});
var s=document.getElementById('langsel');if(s)s.value=cur;if(window.TQPaintTheme)TQPaintTheme()}
function build(){var hdr=document.querySelector('header .nav');if(!hdr||document.getElementById('langsel'))return;
var sel=document.createElement('select');sel.id='langsel';sel.className='lang';sel.setAttribute('aria-label','Language');
sel.innerHTML=Object.keys(NAMES).map(function(k){return '<option value="'+k+'">'+NAMES[k]+'</option>'}).join('');
sel.onchange=function(){cur=sel.value;try{localStorage.setItem('tq-lang',cur)}catch(e){}apply()};
var tg=document.getElementById('tg');hdr.insertBefore(sel,tg);}
function mapNav(){var map={'#about':'nav_about','#programmes':'nav_programmes','#assess':'nav_assess','#match':'nav_match','#compass':'nav_compass','#careers':'nav_careers','#cbt':'nav_cbt','#grants':'nav_grants','#counselling':'nav_counsel','#resources':'nav_resources','#contact':'nav_contact','#login':'nav_login'};
[].forEach.call(document.querySelectorAll('header nav a'),function(a){var k=map[a.getAttribute('href')];if(k)a.setAttribute('data-i18n',k)});
var hero=document.querySelector('.hero h1');if(hero)hero.setAttribute('data-i18n','hero_title');var hs=document.querySelector('.hero p.l');if(hs)hs.setAttribute('data-i18n','hero_sub');
var st=document.getElementById('start');if(st){var k=st.querySelector('.kicker'),h=st.querySelector('h2'),p=st.querySelector('.sub');if(k)k.setAttribute('data-i18n','start_kicker');if(h)h.setAttribute('data-i18n','start_title');if(p)p.setAttribute('data-i18n','start_sub');
[].forEach.call(st.querySelectorAll('a.st'),function(a,i){a.querySelector('h3').setAttribute('data-i18n','st'+(i+1));a.querySelector('p').setAttribute('data-i18n','st'+(i+1)+'d')})}}
function init(){mapNav();build();apply();var tg=document.getElementById('tg');
if(tg){var orig=tg.onclick;}}
window.TQI18n={t:t,set:function(l){if(D[l]){cur=l;try{localStorage.setItem('tq-lang',l)}catch(e){}apply()}},lang:function(){return cur}};
if(document.readyState!=='loading')init();else document.addEventListener('DOMContentLoaded',init);
})();
