import{getApps,getApp,initializeApp}from"https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import{getAuth}from"https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
const cfg={apiKey:"AIzaSyC3JebExbgH1n40wzpwNjtASmOPG1tuKIs",authDomain:"mystroshop-eab92.firebaseapp.com",projectId:"mystroshop-eab92",appId:"1:104073035061:web:59d2779f2db7a8a3be207c"};
const app=getApps().length?getApp():initializeApp(cfg),auth=getAuth(app),API="https://mystroshop-api.castormystro.workers.dev";
const currencies=["HTG","EUR","CAD","GBP","DOP","XOF"],$=id=>document.getElementById(id);
let busy=false;
function status(message,error=false){const el=$("adminFxStatus");if(el){el.textContent=message;el.style.color=error?"#b42318":"#067647"}}
async function loadRates(){
 if(busy)return;busy=true;status("Ap chaje to deviz yo...");
 try{
  const r=await fetch(API+"/fx/rates",{cache:"no-store"}),d=await r.json();if(!r.ok||!d.rates)throw Error(d.error||"Pa kapab chaje to yo.");
  for(const code of currencies){const input=$("fxRate"+code);if(input)input.value=Number(d.rates[code]||0)||""}
  $("adminFxUpdated").textContent=d.manual?"To admin anrejistre: "+(d.updated||""):"To otomatik aktyèl: "+(d.updated||"Sous to sou entènèt");
  status("To deviz yo chaje.");
 }catch(e){status(e.message||"Erè pandan chajman.",true)}
 finally{busy=false}
}
async function saveRates(){
 if(busy)return;const user=auth.currentUser;if(!user){status("Konekte kòm admin anvan.",true);return}
 const rates={USD:1};for(const code of currencies){const v=Number($("fxRate"+code)?.value);if(!Number.isFinite(v)||v<=0||v>100000000){status("Mete yon to pozitif pou "+code+".",true);return}rates[code]=v}
 busy=true;const btn=$("saveFxRates");if(btn){btn.disabled=true;btn.textContent="Ap anrejistre..."}status("Ap anrejistre to yo...");
 try{
  const r=await fetch(API+"/admin/fx/save",{method:"POST",headers:{"Content-Type":"application/json",Authorization:"Bearer "+await user.getIdToken()},body:JSON.stringify({rates})}),d=await r.json().catch(()=>({}));if(!r.ok)throw Error(d.error||"Anrejistreman echwe.");
  status("To deviz yo anrejistre avèk siksè.");$("adminFxUpdated").textContent="Dènye mizajou: "+(d.updated||new Date().toISOString());
 }catch(e){status(e.message||"Anrejistreman echwe.",true)}
 finally{busy=false;if(btn){btn.disabled=false;btn.textContent="Anrejistre to deviz yo"}}
}
const quickCurrency=$("adminCurrencyQuickSelect");quickCurrency?.addEventListener("change",()=>{const code=quickCurrency.value;if(!code)return;const panel=$("adminFxPanel"),field=code==="USD"?panel?.querySelector("input[readonly]"):$("fxRate"+code);panel?.scrollIntoView({behavior:"smooth",block:"start"});if(field){setTimeout(()=>{field.focus({preventScroll:true});field.scrollIntoView({behavior:"smooth",block:"center"})},350)}const s=$("adminFxStatus");if(s)s.textContent="Deviz chwazi: "+code+" — modifye to a epi anrejistre si sa nesesè.";});
$("refreshFxRates")?.addEventListener("click",loadRates);$("saveFxRates")?.addEventListener("click",saveRates);
const start=()=>{if(auth.currentUser)loadRates();else auth.onAuthStateChanged(u=>{if(u)loadRates()})};
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",start,{once:true});else start();
