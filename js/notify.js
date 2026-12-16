/* Taalif NG | Reminders and notifications. Works when the browser allows it. Background push needs a server key (see README). */
(function(){
var SUP=('Notification' in window)&&('serviceWorker' in navigator);
var KEY='tq-notified';
function seen(){try{return JSON.parse(localStorage.getItem(KEY))||[]}catch(e){return[]}}
function remember(id){var s=seen();if(s.indexOf(id)<0){s.push(id);try{localStorage.setItem(KEY,JSON.stringify(s.slice(-50)))}catch(e){}}}
function show(title,body,link){if(!SUP||Notification.permission!=='granted')return;
navigator.serviceWorker.ready.then(function(reg){return reg.showNotification(title,{body:body,icon:'icons/icon-192.png',badge:'icons/icon-192.png',tag:'taalif-'+link,data:{url:link}})}).catch(function(){});}
function enable(btn){if(!SUP){TQ.toast&&TQ.toast('Notifications are not supported on this browser.','err');return}
Notification.requestPermission().then(function(p){if(p==='granted'){btn.textContent='Reminders on';btn.disabled=true;TQ.toast&&TQ.toast('Reminders are on. We will tell you about new announcements.');show('Taalif NG','Reminders are on. You will hear about new programmes and deadlines.','#programmes')}else{TQ.toast&&TQ.toast('Notifications are blocked. You can allow them in browser settings.','err')}})}
function ui(){var f=document.querySelector('footer .rc');if(!f||document.getElementById('remind'))return;
var b=document.createElement('button');b.id='remind';b.type='button';b.className='mini';b.setAttribute('data-i18n','remind_on');b.textContent='Turn on reminders';
if(!SUP)b.hidden=true;if(SUP&&Notification.permission==='granted'){b.textContent='Reminders on';b.disabled=true}
b.onclick=function(){enable(b)};f.appendChild(b)}
function announce(list){if(!SUP||Notification.permission!=='granted')return;var s=seen();(list||[]).forEach(function(a){if(s.indexOf(a.id)<0){show(a.title||'Taalif NG',a.message||'New update',a.link||'#top');remember(a.id)}})}
window.TQN={announce:announce,enable:enable};
if(document.readyState!=='loading')ui();else document.addEventListener('DOMContentLoaded',ui);
})();
