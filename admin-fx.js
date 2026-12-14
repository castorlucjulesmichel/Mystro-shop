import{getApps,getApp,initializeApp}from"https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import{getAuth}from"https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
const cfg={apiKey:"AIzaSyC3JebExbgH1n40wzpwNjtASmOPG1tuKIs",authDomain:"mystroshop-eab92.firebaseapp.com",projectId:"mystroshop-eab92",appId:"1:104073035061:web:59d2779f2db7a8a3be207c"};
const app=getApps().length?getApp():initializeApp(cfg),auth=getAuth(app),API="https://mystroshop-api.castormystro.workers.dev";
const currencies=["HTG","EUR","CAD","GBP","DOP","XOF"],$=id=>document.getElementById(id);let busy=false,current=null;
function status(message,error=false){const el=$("adminFxStatus");if(el){el.textContent=message;el.style.color=error?"#b42318":"#067647"}}
function fmt(v){return Number(v||0).toLocaleString("en-US",{maximumFractionDigits:6})}
function showMarket(rates){const el=$("fxMarketRates");if(!el)return;el.innerHTML=["USD",...currencies].map(code=>`<div><b>${code}</b><span>${fmt(rates?.[code]|| (code==="USD"?1:0))}</span></div>`).join("")}
async function loadRates(){
 if(busy)return;busy=true;status("Ap chaje 2 seri to yo...");
 try{
  const r=await fetch(API+"/fx/rates",{cache:"no-store"}),d=await r.json();if(!r.ok||!d.rates)throw Error(d.error||"Pa kapab chaje to yo.");
  current=d;showMarket(d.marketRates||{});
  const admin=d.adminRates||{};
  for(const code of currencies){const input=$("fxRate"+code);if(input)input.value=admin[code]!=null?Number(admin[code]):""}
  if($("fxRateMode"))$("fxRateMode").value=d.mode||"market";
  $("adminFxUpdated").textContent="To aktyèl: "+(d.updated||"—")+" · To admin: "+(d.adminUpdated||"Poko defini");
  status(d.mode==="admin"?"Mystro-Shop ap itilize to admin defini.":"Mystro-Shop ap itilize to aktyèl nòmal.");
 }catch(e){status(e.message||"Erè pandan chajman.",true)}
 finally{busy=false}
}
async function saveRates(){
 if(busy)return;const user=auth.currentUser;if(!user){status("Konekte kòm admin anvan.",true);return}
 const mode=$("fxRateMode")?.value||"market",payload={mode};
 if(mode==="admin"){const rates={USD:1};for(const code of currencies){const v=Number($("fxRate"+code)?.value);if(!Number.isFinite(v)||v<=0||v>100000000){status("Mete yon to pozitif pou "+code+".",true);return}rates[code]=v}payload.rates=rates}
 busy=true;const btn=$("saveFxRates");if(btn){btn.disabled=true;btn.textContent="Ap anrejistre..."}status("Ap anrejistre chwa to yo...");
 try{
  const r=await fetch(API+"/admin/fx/save",{method:"POST",headers:{"Content-Type":"application/json",Authorization:"Bearer "+await user.getIdToken()},body:JSON.stringify(payload)}),d=await r.json().catch(()=>({}));if(!r.ok)throw Error(d.error||"Anrejistreman echwe.");
  status(mode==="market"?"To aktyèl nòmal la aktive pou Mystro-Shop.":"To admin defini yo anrejistre epi aktive.");
  await loadRates();
 }catch(e){status(e.message||"Anrejistreman echwe.",true)}
 finally{busy=false;if(btn){btn.disabled=false;btn.textContent="Anrejistre to deviz yo"}}
}
$("refreshFxRates")?.addEventListener("click",loadRates);$("saveFxRates")?.addEventListener("click",saveRates);
const start=()=>{if(auth.currentUser)loadRates();else auth.onAuthStateChanged(u=>{if(u)loadRates()})};
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",start,{once:true});else start();
