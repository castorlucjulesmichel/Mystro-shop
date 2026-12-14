import {getApps,getApp} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import {getAuth,onAuthStateChanged} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
import {getFirestore,collection,getDocs,doc,updateDoc} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";

const $=id=>document.getElementById(id);
const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#039;"}[c]));

async function loadAdminProducts(){
  const box=$("adminProductsList");
  if(!box||!getApps().length||!getAuth(getApp()).currentUser)return;
  box.innerHTML='<div class="empty">Ap chaje pwodwi yo...</div>';
  try{
    const db=getFirestore(getApp());
    const [ps,us]=await Promise.all([getDocs(collection(db,"products")),getDocs(collection(db,"users"))]);
    const users=new Map(us.docs.map(d=>[d.id,{id:d.id,...d.data()}]));
    const products=ps.docs.map(d=>({id:d.id,...d.data()})).sort((a,b)=>{
      const ta=a.createdAt?.toMillis?.()||0,tb=b.createdAt?.toMillis?.()||0;
      return tb-ta;
    });
    box.innerHTML=products.length?products.map(p=>{
      const u=users.get(p.sellerId)||{};
      const sellerName=p.sellerName||u.name||u.displayName||[u.firstName,u.lastName].filter(Boolean).join(" ")||p.sellerEmail||u.email||p.sellerId||"—";
      const sellerEmail=p.sellerEmail||u.email||"";
      return `<article class="product-admin-item">
        <div class="product-admin-main">
          <strong class="product-admin-name">${esc(p.name||"Pwodwi")}</strong>
          <div class="product-admin-seller">👤 <b>Vandè:</b> ${esc(sellerName)}</div>
          ${sellerEmail&&sellerEmail!==sellerName?`<small>${esc(sellerEmail)}</small>`:""}
          <div class="product-admin-meta">
            <span>${esc(p.currency||"HTG")} ${(Number(p.price)||0).toLocaleString()}</span>
            <span>Stock: ${esc(p.stock??0)}</span>
            <span>Estati: ${esc(p.status||"active")}</span>
          </div>
        </div>
        ${p.imageUrl?`<img class="product-admin-thumb" src="${esc(p.imageUrl)}" alt="${esc(p.name||"Pwodwi")}">`:""}
      </article>`;
    }).join(""):"<div class='empty'>Pa gen pwodwi.</div>";
    products.forEach((p,i)=>{
      const a=box.querySelectorAll(".product-admin-item")[i];if(!a)return;
      const s=document.createElement("select");s.dataset.mode=p.id;
      [["none","Pa gen KADO"],["gift","Pri espesyal"],["discount40","Rabè 40%"]].forEach(x=>{const o=document.createElement("option");o.value=x[0];o.textContent=x[1];o.selected=(p.kadoMode||"none")===x[0];s.appendChild(o)});
      const n=document.createElement("input");n.dataset.price=p.id;n.type="number";n.min="0.01";n.placeholder="Pri KADO";n.value=p.kadoPrice||"";
      const b=document.createElement("button");b.type="button";b.dataset.save=p.id;b.textContent="Sove";
      const d=document.createElement("div");d.style.cssText="padding:10px;background:#f4f6ff;border-radius:10px;margin-top:8px";
      const t=document.createElement("b");t.textContent="🎁 KADO / Pwomosyon";d.append(t,s,n,b);a.appendChild(d);
    });
    if(!box.dataset.kadoBound){box.dataset.kadoBound="1";box.addEventListener("click",async e=>{
      const b=e.target.closest("[data-save]");if(!b)return;const id=b.dataset.save;
      const mode=[...box.querySelectorAll("[data-mode]")].find(x=>x.dataset.mode===id)?.value;
      const price=Number([...box.querySelectorAll("[data-price]")].find(x=>x.dataset.price===id)?.value); 
      if(!mode){alert("Opsyon KADO a pa chaje. Rafrechi paj Admin lan.");return;}
      if(mode==="gift"&&(!Number.isFinite(price)||price<=0)){alert("Antre yon pri ki pi gran pase zewo.");return;}
      b.disabled=true;try{await updateDoc(doc(db,"products",id),{kadoMode:mode,kadoPrice:mode==="gift"?price:null});b.textContent="Sove ✓";}catch(err){console.error("KADO save failed:",err);const code=err?.code||"erè";const detail=err?.message||"Pa gen detay";alert("KADO pa sove. "+code+" — "+detail);}finally{b.disabled=false;}
    })}
  }catch(error){
    console.error(error);
    box.innerHTML="<div class='empty'>Nou pa ka chaje enfòmasyon pwodwi yo.</div>";
  }
}

function start(){if(!getApps().length)return;onAuthStateChanged(getAuth(getApp()),u=>{if(u)setTimeout(loadAdminProducts,350)});document.addEventListener("click",e=>{if(e.target.closest?.("#refreshAdminBtn"))setTimeout(loadAdminProducts,250)})}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",start,{once:true});else start();
