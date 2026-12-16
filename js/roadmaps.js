/* Taalif NG | Tech skills and learning roadmaps for each course field.
   Resources are free or free-to-audit and are named by their provider. Links point to the provider's home page; check the exact course page before sending a student. */
window.RES_FREE={
  ka:{n:'Khan Academy',u:'https://www.khanacademy.org',why:'Maths, statistics and computing basics, free'},
  fcc:{n:'freeCodeCamp',u:'https://www.freecodecamp.org',why:'Coding practice with certificates, free'},
  gdg:{n:'Google Digital Garage',u:'https://learndigital.withgoogle.com',why:'Digital skills and career courses, free certificates'},
  msl:{n:'Microsoft Learn',u:'https://learn.microsoft.com',why:'Office, Power BI, Azure and Windows paths, free'},
  kag:{n:'Kaggle Learn',u:'https://www.kaggle.com/learn',why:'Short Python, pandas and data courses, free'},
  cs50:{n:'Harvard CS50 (edX, audit)',u:'https://cs50.harvard.edu',why:'Introduction to computer science, free'},
  mdn:{n:'MDN Web Docs',u:'https://developer.mozilla.org',why:'Reference for HTML, CSS and JavaScript, free'},
  aoi:{n:'Elements of AI',u:'https://www.elementsofai.com',why:'Introduction to AI, free, University of Helsinki'},
  gcs:{n:'Google Cloud Skills Boost',u:'https://www.cloudskillsboost.google',why:'Cloud labs, free tier'}
};
window.TECH_FIELDS={
  computing:{label:'Computing and data',skills:[
    {n:'Python programming',lvl:'Foundation',why:'Used for automation, analysis and software'},
    {n:'Data handling with spreadsheets',lvl:'Foundation',why:'Used in every data role'},
    {n:'SQL for databases',lvl:'Core',why:'Used to read and manage business data'},
    {n:'Version control with Git',lvl:'Core',why:'Used by every software team'}],
   roadmap:[
    {p:'Months 1-3',t:'Foundations',g:['Learn how computers work and basic logic','Write small Python programs'],r:['cs50','kag']},
    {p:'Months 4-6',t:'Data and web',g:['Clean and analyse data in spreadsheets and pandas','Build one small web page'],r:['kag','mdn']},
    {p:'Months 7-9',t:'Projects',g:['Complete two portfolio projects','Learn Git and share code online'],r:['fcc','gdg']},
    {p:'Months 10-12',t:'Job readiness',g:['Practise interview problems','Apply for internships and entry roles'],r:['gcs','msl']}]},
  engineering:{label:'Engineering and building',skills:[
    {n:'Spreadsheets for calculations',lvl:'Foundation',why:'Used for estimates and data'},
    {n:'Technical drawing and CAD',lvl:'Core',why:'Used to draw and model designs'},
    {n:'Python for calculations',lvl:'Core',why:'Used to automate analysis and simulations'},
    {n:'Report writing',lvl:'Core',why:'Engineers must document decisions'}],
   roadmap:[
    {p:'Months 1-3',t:'Maths and spreadsheets',g:['Strengthen algebra and calculus','Build calculation sheets'],r:['ka','msl']},
    {p:'Months 4-6',t:'Programming basics',g:['Learn Python for calculations','Solve small engineering problems with code'],r:['kag','cs50']},
    {p:'Months 7-9',t:'Design tools',g:['Learn a free CAD tool and draw simple parts','Write a short technical report'],r:['msl']},
    {p:'Months 10-12',t:'Industrial readiness',g:['Prepare for industrial training (SIWES)','Build a small portfolio of projects'],r:['gdg']}]},
  health:{label:'Health and medicine',skills:[
    {n:'Spreadsheets for records',lvl:'Foundation',why:'Used to track patient and clinic data'},
    {n:'Basic data and statistics',lvl:'Core',why:'Used in research and public health'},
    {n:'Digital health records',lvl:'Core',why:'Most clinics now use electronic records'},
    {n:'Evidence and research reading',lvl:'Core',why:'Keeps practice based on current evidence'}],
   roadmap:[
    {p:'Months 1-3',t:'Core sciences',g:['Strengthen biology and chemistry','Learn to read health articles'],r:['ka']},
    {p:'Months 4-6',t:'Data for health',g:['Learn spreadsheets and basic statistics','Analyse a simple health dataset'],r:['kag','msl']},
    {p:'Months 7-9',t:'Digital health',g:['Learn how electronic health records work','Understand data privacy in health'],r:['gdg']},
    {p:'Months 10-12',t:'Practice readiness',g:['Join clinical or community placements','Keep a learning log'],r:['aoi']}]},
  business:{label:'Business and finance',skills:[
    {n:'Advanced spreadsheets',lvl:'Foundation',why:'Used for budgets, forecasts and reports'},
    {n:'Data visualisation (Power BI)',lvl:'Core',why:'Used to present results to managers'},
    {n:'Basic statistics',lvl:'Core',why:'Used to read trends and risks'},
    {n:'Digital marketing basics',lvl:'Useful',why:'Used by most businesses online'}],
   roadmap:[
    {p:'Months 1-3',t:'Spreadsheets',g:['Build budgets and formulas','Learn pivot tables'],r:['msl','ka']},
    {p:'Months 4-6',t:'Data analysis',g:['Learn basic statistics','Clean data with a spreadsheet'],r:['kag','ka']},
    {p:'Months 7-9',t:'Dashboards',g:['Build a Power BI dashboard from a free dataset','Present findings in a short report'],r:['msl']},
    {p:'Months 10-12',t:'Business skills',g:['Complete the digital marketing course','Prepare a small business plan'],r:['gdg']}]},
  arts:{label:'Law, arts and media',skills:[
    {n:'Digital research',lvl:'Foundation',why:'Used to find and check sources'},
    {n:'Word processing and layout',lvl:'Foundation',why:'Used to write and format documents'},
    {n:'Content creation (design tools)',lvl:'Core',why:'Used in media, marketing and communications'},
    {n:'Presentation skills',lvl:'Core',why:'Used in courts, newsrooms and offices'}],
   roadmap:[
    {p:'Months 1-3',t:'Writing and research',g:['Practise clear writing','Learn to verify online sources'],r:['gdg']},
    {p:'Months 4-6',t:'Digital tools',g:['Learn Word and PowerPoint well','Make a short illustrated article'],r:['msl']},
    {p:'Months 7-9',t:'Content',g:['Make short videos or podcasts','Publish work in a portfolio'],r:['gdg']},
    {p:'Months 10-12',t:'Career readiness',g:['Write a CV and portfolio page','Apply for internships'],r:['gdg']}]},
  education:{label:'Education and faith',skills:[
    {n:'Digital teaching tools',lvl:'Foundation',why:'Used to plan and run lessons online'},
    {n:'Spreadsheets for records',lvl:'Foundation',why:'Used to track learners and results'},
    {n:'Presentation design',lvl:'Core',why:'Used in lessons and training'},
    {n:'Online safety for learners',lvl:'Core',why:'Teachers must protect learners online'}],
   roadmap:[
    {p:'Months 1-3',t:'Digital basics',g:['Learn Word, Excel and PowerPoint','Set up a digital lesson plan'],r:['msl','gdg']},
    {p:'Months 4-6',t:'Classroom technology',g:['Use free tools for quizzes and class work','Learn basic online safety'],r:['gdg']},
    {p:'Months 7-9',t:'Assessment',g:['Analyse learner results in a spreadsheet','Give useful feedback'],r:['kag']},
    {p:'Months 10-12',t:'Teaching practice',g:['Complete teaching practice','Build a portfolio of lesson plans'],r:['gdg']}]},
  agriculture:{label:'Agriculture and environment',skills:[
    {n:'Spreadsheets for farm records',lvl:'Foundation',why:'Used to track yields and costs'},
    {n:'Data collection with phones',lvl:'Core',why:'Used in field surveys'},
    {n:'Basic statistics',lvl:'Core',why:'Used to compare trials'},
    {n:'Mapping with free tools',lvl:'Useful',why:'Used for land and crop records'}],
   roadmap:[
    {p:'Months 1-3',t:'Science and records',g:['Strengthen biology and chemistry','Keep farm records in a spreadsheet'],r:['ka','msl']},
    {p:'Months 4-6',t:'Field data',g:['Collect and check field data','Analyse a small trial'],r:['kag']},
    {p:'Months 7-9',t:'Digital farming',g:['Learn how farm apps and sensors are used','Understand data privacy for farmers'],r:['gdg']},
    {p:'Months 10-12',t:'Practice',g:['Complete field placements','Build a portfolio of projects'],r:['aoi']}]}
};
window.FIELD_TECH={
  'Health':'health','Engineering and technology':'engineering','Business and social sciences':'business',
  'Law, arts and media':'arts','Education and faith':'education','Agriculture and sciences':'agriculture'};
window.courseTech=function(course){
  var key=course.tags&&course.tags.indexOf('tech')>-1?'computing':(FIELD_TECH[course.f]||'business');
  if(course.id==='cs')key='computing';
  if(course.id==='eng')key='engineering';
  var f=TECH_FIELDS[key];
  var extra=course.id==='cs'?[]:[];
  return{fieldKey:key,fieldLabel:f.label,skills:f.skills,roadmap:f.roadmap,resources:Object.keys(RES_FREE).map(function(k){return RES_FREE[k]}).slice(0,0)};
};
