/* Taalif NG | Sign-in extras: show/hide password and "Forgot password" (Supabase reset email) */
(function(){
var $=function(i){return document.getElementById(i)};
$('pwt').onclick=function(){var p=$('pw'),s=p.type==='password';p.type=s?'text':'password';this.textContent=s?'Hide password':'Show password'};
$('lf').addEventListener('submit',function(){$('le').className=''},true);
if(TQ.db&&TQ.db.on){
$('fpb').hidden=false;
$('fpb').onclick=function(){var e=$('em').value.trim();if(!e){$('le').className='';$('le').textContent='Type your email above first.';return}
TQ.db.cl.auth.resetPasswordForEmail(e,{redirectTo:location.origin+location.pathname}).then(function(r){$('le').className=r.error?'':'ok';$('le').textContent=r.error?'Could not send the email. Please try again later.':'If that email has an account, a reset link is on its way. Check your inbox and spam folder.'}).catch(function(){$('le').className='';$('le').textContent='Could not reach the server. Try again.'})};
TQ.db.cl.auth.onAuthStateChange(function(ev){if(ev==='PASSWORD_RECOVERY'){history.replaceState(null,'',location.pathname);if(window.ACC)ACC.recover()}})}
})();
