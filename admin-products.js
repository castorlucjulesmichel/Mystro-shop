import {getApps,getApp} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import {getAuth,onAuthStateChanged} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
import {getFirestore,collection,getDocs,doc,updateDoc,deleteDoc} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";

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
      return `<article class="product-admin-item" data-product-id="${esc(p.id)}">
        <div class="product-admin-main">
          <strong class="product-admin-name">${esc(p.name||"Pwodwi")}</strong>
          <div class="product-admin-seller">👤 <b>Vandè:</b> ${esc(sellerName)}</div>
          ${sellerEmail&&sellerEmail!==sellerName?`<small>${esc(sellerEmail)}</small>`:""}
          <div class="product-admin-meta">
            <span>${esc(p.currency||"HTG")} ${(Number(p.price)||0).toLocaleString()}</span>
            <span>Stock: ${esc(p.stock??0)}</span>
            <span><b>Estati pwodwi:</b> ${esc(p.status||"active")}</span>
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
      const b=document.createElement("button");b.type="button";b.textContent="Sove KADO";
      const msg=document.createElement("small");msg.style.cssText="display:block;margin-top:6px;font-weight:600";
      const d=document.createElement("div");d.className="kado-admin-controls";
      s.className="kado-admin-mode";n.className="kado-admin-price";b.className="kado-admin-save";msg.className="kado-admin-message";const t=document.createElement("b");t.className="kado-admin-title";t.textContent="🎁 KADO / Pwomosyon";const kadoState=document.createElement("small");kadoState.className="kado-admin-state";kadoState.style.cssText="display:block;margin:4px 0 8px;font-weight:700";const refreshKadoState=()=>{kadoState.textContent=(s.value==="none"?"Estati KADO: Pa gen KADO":(p.kadoMode===s.value?"Estati KADO: Anrejistre":"Estati KADO: Poko anrejistre"));kadoState.style.color=(s.value==="none"||p.kadoMode===s.value)?"#667085":"#b54708"};refreshKadoState();s.addEventListener("change",refreshKadoState);d.append(t,kadoState,s,n,b,msg);a.appendChild(d);
      b.addEventListener("click",async()=>{
        const mode=s.value,price=Number(n.value);
        if(mode==="gift"&&(!Number.isFinite(price)||price<=0)){msg.textContent="Antre yon pri ki pi gran pase zewo.";msg.style.color="#b42318";return;}
        b.disabled=true;b.textContent="Ap sove...";msg.textContent="";
        try{
          await updateDoc(doc(db,"products",p.id),{kadoMode:mode,kadoPrice:mode==="gift"?price:null});
          p.kadoMode=mode;p.kadoPrice=mode==="gift"?price:null;refreshKadoState();msg.textContent="✓ KADO anrejistre avèk siksè.";msg.style.color="#067647";b.textContent="Sove ✓";
        }catch(err){
          console.error("KADO save failed:",err);
          msg.textContent="Erè: "+(err?.code||"unknown")+" — "+(err?.message||"Pa kapab sove.");
          msg.style.color="#b42318";b.textContent="Eseye ankò";
        }finally{b.disabled=false;}
      });

      const del=document.createElement("button");
      del.type="button";
      del.className="kado-admin-save";
      del.textContent="🗑️ Siprime pwodwi";
      del.style.cssText="background:#b42318;color:#fff;margin-top:10px";
      del.addEventListener("click",async()=>{
        if(!confirm(`Èske ou sèten ou vle siprime pwodwi "${p.name||"Pwodwi"}" la? Aksyon sa a pa ka defèt.`))return;
        del.disabled=true;del.textContent="Ap siprime...";
        try{
          await deleteDoc(doc(db,"products",p.id));
          a.remove();
          const remaining=box.querySelectorAll(".product-admin-item").length;
          if(!remaining)box.innerHTML="<div class='empty'>Pa gen pwodwi.</div>";
        }catch(err){
          console.error("Admin product delete failed:",err);
          del.disabled=false;
          del.textContent="Eseye ankò";
          msg.textContent="Pa kapab siprime pwodwi a: "+(err?.code||err?.message||"erè");
          msg.style.color="#b42318";
        }
      });
      d.appendChild(del);
    });
  }catch(error){
    console.error(error);
    box.innerHTML="<div class='empty'>Nou pa ka chaje enfòmasyon pwodwi yo.</div>";
  }
}

function start(){if(!getApps().length)return;onAuthStateChanged(getAuth(getApp()),u=>{if(u)setTimeout(loadAdminProducts,350)});document.addEventListener("click",e=>{if(e.target.closest?.("#refreshAdminBtn"))setTimeout(loadAdminProducts,250)})}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",start,{once:true});else start();