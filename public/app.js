(() => {
const $ = id => document.getElementById(id);
let myId = localStorage.getItem("nikan_id") || "";
let myName = localStorage.getItem("nikan_name") || "";
let selected = "all", lastId = 0, allMessages = [], busy = false;
const toast = text => { $("toast").textContent=text; $("toast").classList.add("show"); setTimeout(()=>$("toast").classList.remove("show"),2300); };
async function api(url, options={}) {
  const r=await fetch(url,{cache:"no-store",...options});
  const d=await r.json().catch(()=>({}));
  if(!r.ok) throw new Error(d.error || "خطا در ارتباط با سرور");
  return d;
}
function newId(){return "device_"+Array.from(crypto.getRandomValues(new Uint8Array(16)),b=>b.toString(16).padStart(2,"0")).join("");}
async function register(){await api("/api/register",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({id:myId,name:myName})});}
function connected(ok){$("status").textContent=ok?"متصل به شبکه محلی":"ارتباط قطع شد";$("dot").style.background=ok?"#36d995":"#f87171";}
function choose(id,name){
 selected=id;$("chatTitle").textContent=name;$("chatSub").textContent=id==="all"?"پیام برای تمام کاربران شبکه":"گفت‌وگوی خصوصی";
 $("all").classList.toggle("selected",id==="all");document.querySelectorAll("#devices .device").forEach(b=>b.classList.toggle("selected",b.dataset.id===id));drawMessages();
}
function drawDevices(list){
 $("count").textContent=list.length;$("devices").replaceChildren();
 list.filter(d=>d.id!==myId).forEach(d=>{
  const b=document.createElement("button");b.className="device"+(selected===d.id?" selected":"");b.dataset.id=d.id;
  const av=document.createElement("span");av.className="avatar";av.textContent=d.name.slice(0,1).toUpperCase();
  const info=document.createElement("span"),name=document.createElement("b"),sub=document.createElement("small");
  name.textContent=d.name;sub.textContent="آنلاین";info.append(name,sub);b.append(av,info);b.onclick=()=>choose(d.id,d.name);$("devices").append(b);
 });
 if(selected!=="all"&&!list.some(d=>d.id===selected))choose("all","همه دستگاه‌ها");
}
function drawMessages(){
 const list=allMessages.filter(m=>selected==="all"?(m.to==="all"||m.to===myId||m.from===myId):((m.to===selected&&m.from===myId)||(m.from===selected&&m.to===myId)));
 const box=$("messages");box.replaceChildren();
 if(!list.length){const e=document.createElement("div");e.className="empty";for(const [tag,txt] of [["strong","✉"],["b","هنوز پیامی نیست"],["small","اولین پیام را بفرست."]]){const n=document.createElement(tag);n.textContent=txt;e.append(n);}box.append(e);return;}
 list.forEach(m=>{const article=document.createElement("article");article.className="msg"+(m.from===myId?" mine":"");const meta=document.createElement("div");meta.className="meta";const who=document.createElement("b");who.textContent=m.from===myId?"شما":m.fromName;const time=document.createElement("time");time.textContent=new Date(m.time).toLocaleTimeString("fa-IR",{hour:"2-digit",minute:"2-digit"});const p=document.createElement("p");p.textContent=m.text;meta.append(who,time);article.append(meta,p);box.append(article);});
 box.scrollTop=box.scrollHeight;
}
async function poll(){
 if(!myId||busy)return;busy=true;
 try{
  await register();
  const [ds,ms]=await Promise.all([api("/api/devices"),api(`/api/messages?deviceId=${encodeURIComponent(myId)}&after=${lastId}`)]);
  drawDevices(ds.devices);
  ms.messages.forEach(m=>{if(!allMessages.some(x=>x.id===m.id))allMessages.push(m);lastId=Math.max(lastId,m.id);});
  if(allMessages.length>1500)allMessages=allMessages.slice(-1500);
  drawMessages();connected(true);
 }catch(e){connected(false);}finally{busy=false;}
}
$("loginForm").addEventListener("submit",async e=>{
 e.preventDefault();myName=$("name").value.trim();if(!myName)return;myId=myId||newId();
 localStorage.setItem("nikan_id",myId);localStorage.setItem("nikan_name",myName);
 try{await register();$("login").classList.add("hidden");$("app").classList.remove("hidden");await poll();toast("وارد پیام‌رسان شدی.");}
 catch(err){toast(err.message);}
});
$("all").onclick=()=>choose("all","همه دستگاه‌ها");
$("sendForm").addEventListener("submit",async e=>{
 e.preventDefault();const text=$("message").value.trim();if(!text)return;
 try{await api("/api/messages",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({from:myId,to:selected,text})});$("message").value="";await poll();}
 catch(err){toast(err.message);}
});
if(myName&&myId){$("name").value=myName;$("loginForm").requestSubmit();}
setInterval(poll,1800);
window.addEventListener("focus",poll);
})();
