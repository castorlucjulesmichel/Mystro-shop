import{getApps,getApp,initializeApp}from"https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import{getAuth}from"https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
const cfg={apiKey:"AIzaSyC3JebExbgH1n40wzpwNjtASmOPG1tuKIs",authDomain:"mystroshop-eab92.firebaseapp.com",projectId:"mystroshop-eab92",appId:"1:104073035061:web:59d2779f2db7a8a3be207c"};
const app=getApps().length?getApp():initializeApp(cfg),auth=getAuth(app),API="https://mystroshop-api.castormystro.workers.dev";
const $=id=>document.getElementById(id),esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const money=n=>Number(n||0).toLocaleString("fr-HT",{minimumFractionDigits:2,maximumFractionDigits:2});
let busy=false;
async function api(path,body={}){
 const user=auth.currentUser;if(!user)throw Error("Konekte kòm admin.");
 const r=await fetch(API+path,{method:"POST",headers:{"Content-Type":"application/json",Authorization:`Bearer ${await user.getIdToken()}`},body:JSON.stringify(body)});
 const d=await r.json().catch(()=>({}));if(!r.ok)throw Error(d.error||`HTTP_${r.status}`);return d;
}
function render(items){
 const root=$("adminPayoutTransfersList");if(!root)return;
 if(!items.length){root.innerHTML='<p class="panel-sub">Pa gen transfè pou montre.</p>';return}
 root.innerHTML=items.map(p=>`<article class="list-item" style="display:block;margin:10px 0;padding:14px;border:1px solid #e5e7eb;border-radius:12px">
 <div style="display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap"><strong>${esc(p.sellerName||p.sellerId||"Vandè")}</strong><span class="role">${p.status==="paid"?"Peye":"An atant"}</span></div>
 <p style="margin:8px 0"><b>Kòmand:</b> ${esc(p.orderId)} · <b>Montan:</b> ${money(p.amount)} ${esc(p.currency||"HTG")}</p>
 <p style="margin:6px 0"><b>Metòd:</b> ${esc(p.method||"Pa presize")} · <b>Non sou kont:</b> ${esc(p.accountHolder||"—")}</p>
 <p style="margin:6px 0;overflow-wrap:anywhere"><b>Kont:</b> ${esc(p.accountDetails||"Pa gen enfòmasyon kont; kontakte vandè a.")}</p>
 ${p.status==="paid"?`<p style="margin:6px 0"><b>Referans transfè:</b> ${esc(p.transferReference||"—")} · <b>Dat:</b> ${esc(p.paidAt||"—")}</p>`:`<form data-payout-id="${esc(p.id)}" style="display:grid;gap:8px;margin-top:12px"><label>Referans transfè a<input name="transferReference" required maxlength="120" placeholder="Nimewo tranzaksyon / referans"></label><label>Nòt admin (opsyonèl)<input name="note" maxlength="300" placeholder="Nòt entèn"></label><button class="primary" type="submit">Konfime transfè fèt</button></form>`}
 </article>`).join("");
}
async function refresh(){
 if(busy)return;busy=true;const root=$("adminPayoutTransfersList");if(root)root.innerHTML="<p>Ap chaje...</p>";
 try{const d=await api("/admin/payouts/list");render(d.items||[])}
 catch(e){console.error(e);if(root)root.innerHTML=`<p class="message">${esc(e.message||"Pa kapab chaje transfè yo.")}</p>`}
 finally{busy=false}
}
$("refreshPayoutTransfers")?.addEventListener("click",refresh);
$("adminPayoutTransfersList")?.addEventListener("submit",async e=>{
 const form=e.target.closest("form[data-payout-id]");if(!form)return;e.preventDefault();
 const btn=form.querySelector('button[type="submit"]');if(btn){btn.disabled=true;btn.textContent="Ap anrejistre..."}
 try{const data=new FormData(form);await api("/admin/payouts/mark-paid",{payoutId:form.dataset.payoutId,transferReference:String(data.get("transferReference")||"").trim(),note:String(data.get("note")||"").trim()});alert("Transfè a make kòm peye.");await refresh()}
 catch(err){alert(err.message||"Pa kapab konfime transfè a.");if(btn){btn.disabled=false;btn.textContent="Konfime transfè fèt"}}
});
const start=()=>{if(auth.currentUser)refresh();else auth.onAuthStateChanged(user=>{if(user)refresh()})};
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",start,{once:true});else start();
