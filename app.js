import{createClient as ct}from"https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm";import{SUPABASE_URL as dt,SUPABASE_ANON_KEY as lt,VAPID_PUBLIC_KEY as F}from"./config.js";const f=ct(dt,lt),_=document.getElementById("app"),Y=[["Gym","\u{1F3CB}\uFE0F"],["Run","\u{1F3C3}"],["Walk","\u{1F6B6}"],["Steps","\u{1F45F}"],["Cycling","\u{1F6B4}"],["Yoga","\u{1F9D8}"],["Sports","\u{1F3F8}"],["Swim","\u{1F3CA}"],["Other","\u26A1"]],ut=["\u{1F525}","\u{1F4AA}","\u{1F44F}"],q=5,mt=[3,7,14,30,60,100],J=["b","p","o","k"],e={user:null,me:null,duos:[],active:null,share:null,workouts:[],reactions:[],urls:{},tab:"today",type:"Gym",busy:!1,form:{minutes:"",notes:"",day:null},file:null,preview:null,imports:null,pickOpen:!1,authMsg:""},p=t=>String(t??"").replace(/[&<>"']/g,a=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[a]),R=t=>`${t.getFullYear()}-${String(t.getMonth()+1).padStart(2,"0")}-${String(t.getDate()).padStart(2,"0")}`,k=()=>R(new Date),O=(t,a)=>{const[s,n,o]=t.split("-").map(Number);return R(new Date(s,n-1,o+a))},pt=t=>(Y.find(a=>a[0]===t)||[,t==="Rest day"?"\u{1F634}":"\u26A1"])[1],P=t=>(t||"?").trim().slice(0,1).toUpperCase();let K;function y(t){const a=document.getElementById("toast");a.textContent=t,a.classList.add("show"),clearTimeout(K),K=setTimeout(()=>a.classList.remove("show"),2600)}function ht(){const t=["#34d399","#fbbf24","#60a5fa","#f472b6","#a78bfa"];for(let a=0;a<36;a++){const s=document.createElement("i");s.className="confetti",s.style.left=50+(Math.random()*20-10)+"%",s.style.background=t[a%t.length],s.style.setProperty("--dx",Math.random()*300-150+"px"),s.style.setProperty("--dy",Math.random()*-320-80+"px"),s.style.setProperty("--rot",Math.random()*720-360+"deg"),document.body.appendChild(s),setTimeout(()=>s.remove(),1400)}}const x=()=>e.duos.find(t=>t.id===e.active)||null,M=()=>x()?.buddy||null,ft=t=>Math.max(0,e.duos.indexOf(t)),C=t=>J[ft(t)%J.length],L=t=>e.workouts.filter(a=>a.pair_id===t),T=(t,a)=>new Set(L(a).filter(s=>s.user_id===t).map(s=>s.day));function V(t){if(!t.buddy)return new Set;const a=T(e.me.id,t.id),s=T(t.buddy.id,t.id);return new Set([...a].filter(n=>s.has(n)))}function z(t){let a=k();t.has(a)||(a=O(a,-1));let s=0;for(;t.has(a);)s++,a=O(a,-1);return s}function yt(t){let a=0;for(const s of t){if(t.has(O(s,-1)))continue;let n=0,o=s;for(;t.has(o);)n++,o=O(o,1);a=Math.max(a,n)}return a}const A={Gym:["min","Minutes"],Run:["km","Distance in km"],Walk:["km","Distance in km"],Steps:["steps","Total steps today"],Cycling:["km","Distance in km"],Yoga:["min","Minutes"],Sports:["min","Minutes"],Swim:["laps","Laps"],Other:["min","Minutes"]},U=t=>(A[t]||A.Other)[0],N=15,W=t=>t.unit&&t.amount!=null?Number(t.amount):t.minutes||0,X=t=>t.unit||"min";function H(t){const a=W(t),s=X(t);return a?s==="steps"?`${a.toLocaleString("en-IN")} steps`:s==="km"?`${a} km`:s==="laps"?`${a} laps`:`${a} min`:""}function gt(t){const a=W(t),s=X(t);return s==="steps"?Math.min(20,Math.floor(a/1e3)):s==="km"?Math.min(40,Math.floor(a*2)):s==="laps"?Math.min(20,Math.floor(a/2)):Math.floor(a/10)}const D=t=>t.type==="Rest day"?0:10+(t.photo_path?N:0)+gt(t);function bt(){const t=new Date;return t.setDate(t.getDate()-(t.getDay()+6)%7),R(t)}function Q(t,a){const s=L(a).filter(i=>i.user_id===t),n=bt(),o=s.filter(i=>i.day>=n&&i.type!=="Rest day"),r=s.reduce((i,m)=>i+D(m),0);return{weekCount:new Set(o.map(i=>i.day)).size,weekSteps:o.reduce((i,m)=>i+(X(m)==="steps"?W(m):0),0),weekPhotos:new Set(o.filter(i=>i.photo_path).map(i=>i.day)).size,weekXp:o.reduce((i,m)=>i+D(m),0),xp:r,level:Math.floor(r/100)+1,toNext:100-r%100}}function Z(){const t=e.duos.filter(a=>a.buddy).map(a=>a.id);return e.share?t.filter(a=>e.share.includes(a)):t}async function vt(){const{data:t}=await f.from("profiles").select("*").eq("id",e.user.id).maybeSingle();e.me=t}async function S(){const[t,a,s,n,o]=await Promise.all([f.from("members").select("pair_id,user_id"),f.from("pairs").select("*"),f.from("profiles").select("id,name"),f.from("workouts").select("*").order("created_at",{ascending:!1}).limit(3e3),f.from("reactions").select("*")]),r=t.data||[],i=Object.fromEntries((s.data||[]).map(c=>[c.id,c.name]));e.duos=(a.data||[]).sort((c,l)=>String(c.created_at).localeCompare(String(l.created_at))).map(c=>{const l=r.find(v=>v.pair_id===c.id&&v.user_id!==e.me.id);return{id:c.id,code:c.code,buddy:l?{id:l.user_id,name:i[l.user_id]||"Buddy"}:null}}),e.duos.find(c=>c.id===e.active)||(e.active=(e.duos.find(c=>c.buddy)||e.duos[0])?.id||null),e.workouts=n.data||[],e.reactions=o.data||[];const m=[...new Set(e.workouts.filter(c=>c.photo_path&&!e.urls[c.photo_path]).slice(0,60).map(c=>c.photo_path))];if(m.length){const{data:c}=await f.storage.from("photos").createSignedUrls(m,3600);(c||[]).forEach(l=>{l.signedUrl&&(e.urls[l.path]=l.signedUrl)})}}let tt;function $t(){if(tt)return;let t;const a=()=>{clearTimeout(t),t=setTimeout(async()=>{await S(),b()},400)};tt=f.channel("buddyfit").on("postgres_changes",{event:"*",schema:"public",table:"workouts"},a).on("postgres_changes",{event:"*",schema:"public",table:"reactions"},a).on("postgres_changes",{event:"*",schema:"public",table:"members"},a).subscribe()}document.addEventListener("visibilitychange",async()=>{document.visibilityState==="visible"&&e.me&&(await S(),b())});async function I(){if(!e.user)return B();if(await vt(),!e.me||(await S(),!e.duos.length))return at();$t(),b()}async function wt(){"serviceWorker"in navigator&&navigator.serviceWorker.register("sw.js").catch(()=>{});const{data:{session:t}}=await f.auth.getSession();e.user=t?.user??null,f.auth.onAuthStateChange((a,s)=>{const n=s?.user??null;(n?.id??null)!==(e.user?.id??null)&&(e.user=n,e.me=null,e.duos=[],I())}),await I()}function et(){return'<div class="logo"><span class="bolt">\u26A1</span> Buddy<b>Fit</b></div><p class="mute center" style="margin:0 0 22px">Two people. One streak. No excuses.</p>'}function B(){_.innerHTML=`${et()}
  <div class="card glass stack">
    <input id="email" type="email" placeholder="Email" autocomplete="email">
    <input id="password" type="password" placeholder="Password (6+ characters)" autocomplete="current-password">
    ${e.authMsg?`<p class="mute center">${p(e.authMsg)}</p>`:""}
    <button class="primary" data-a="signin">Sign in</button>
    <button class="ghost" data-a="signup">Create account</button>
  </div>`}function at(){_.innerHTML=`${et()}
  <div class="card glass stack">
    <h3>Your name</h3>
    <input id="name" placeholder="What should your buddy see?" maxlength="20" value="${p(e.me?.name||"")}">
  </div>
  <div class="card glass stack">
    <h3>Start a new duo</h3>
    <p class="mute" style="margin:0">You get a code to share with one buddy.</p>
    <button class="primary" data-a="createPair">Create our duo</button>
  </div>
  <div class="card glass stack">
    <h3>Or join your buddy</h3>
    <input id="code" placeholder="6 letter code" maxlength="6" style="text-transform:uppercase;letter-spacing:.2em;text-align:center">
    <button class="ghost" data-a="joinPair">Join</button>
  </div>`}function kt(t){const a=[];let s=[],n="",o=!1;for(let r=0;r<t.length;r++){const i=t[r];o?i==='"'?t[r+1]==='"'?(n+='"',r++):o=!1:n+=i:i==='"'?o=!0:i===","?(s.push(n),n=""):i===`
`?(s.push(n),a.push(s),s=[],n=""):i!=="\r"&&(n+=i)}return(n||s.length)&&(s.push(n),a.push(s)),a}const st=t=>{const a=parseFloat(t);return Number.isFinite(a)?a:null},nt=t=>{if(!t||t==="null")return 0;const a=String(t).split(":").map(Number);return a.some(Number.isNaN)?0:a.length===3?a[0]*3600+a[1]*60+a[2]:a.length===2?a[0]*60+a[1]:0},St=/treadmill|bike|elliptical|walk|jumping jack|run|cycl/i;function _t(t){const a=[],s={};for(const u of t.sets)u.ex&&(s[u.ex]||(s[u.ex]=[],a.push(u.ex)),s[u.ex].push(u));let n=0,o=0,r=0,i=!1,m=!1;const c=a.map(u=>{const g=s[u];if(St.test(u)&&g.every(h=>h.sec>0)){const h=g.reduce((w,j)=>w+j.sec,0);return r+=h,/bike|cycl/i.test(u)?i=!0:m=!0,`${u} ${Math.floor(h/60)}:${String(h%60).padStart(2,"0")}`}const $=[];for(const h of g){const w=`${h.w??""}|${h.reps??""}|${h.sec}`,j=$[$.length-1];j&&j.k===w?j.n++:$.push({k:w,n:1,w:h.w,reps:h.reps,sec:h.sec})}const E=g.filter(h=>h.reps||h.w||h.sec);o+=E.length,n+=g.reduce((h,w)=>h+(w.w||0)*(w.reps||0),0);const rt=$.map(h=>{const w=h.n>1?`${h.n}x`:"";return h.sec&&!h.reps?`${Math.floor(h.sec/60)}:${String(h.sec%60).padStart(2,"0")}`:h.w?`${w}${h.reps??""} @${h.w}kg`:`${w}${h.reps??""}`}).join(", ");return`${u} ${rt}`});let l=Math.round(t.dur/60);t.dur<300&&r&&(l=Math.round(r/60)),l<1&&(l="");const v=o>0?"Gym":i?"Cycling":m?"Walk":"Gym",d=`${t.title}${o?` \xB7 ${o} sets`:""}${n?` \xB7 ${Math.round(n).toLocaleString("en-IN")} kg total`:""}`;return{title:t.title,date:t.date,mins:l,type:v,sets:o,notes:`${d}
${c.join(", ")}`}}function xt(t){const a=kt(t.replace(/^﻿/,"")).filter(d=>d.length>1);if(!a.length)throw new Error("That file is empty");const s=a.shift().map(d=>d.trim().toLowerCase()),[n,o,r,i,m,c,l]=["title","date","duration","exercise","weight","reps","time"].map(d=>s.indexOf(d));if([n,o,i].some(d=>d<0))throw new Error("This does not look like a Lyfta export");const v=new Map;for(const d of a){const u=`${d[n]}|${d[o]}`;v.has(u)||v.set(u,{title:(d[n]||"Workout").trim(),date:d[o],dur:nt(d[r]),sets:[]}),v.get(u).sets.push({ex:(d[i]||"").trim(),w:st(d[m]),reps:st(d[c]),sec:nt(d[l])})}return[...v.values()].map(_t).sort((d,u)=>u.date.localeCompare(d.date))}const ot=t=>new Date(`${t.slice(0,10)}T12:00:00`).toLocaleDateString([],{weekday:"short",day:"numeric",month:"short"});function Mt(){return!e.pickOpen||!e.imports?"":`<section class="card glass">
    <div class="between" style="margin-bottom:10px"><h3 style="margin:0">Pick a Lyfta session</h3><button class="small ghost" data-a="closePick">Close</button></div>
    <div class="picks">${e.imports.slice(0,10).map((t,a)=>`<button class="pick" data-a="pick" data-i="${a}">
      <div><strong>${p(t.title)}</strong><div class="mute">${ot(t.date)} \xB7 ${t.mins||"?"} min${t.sets?` \xB7 ${t.sets} sets`:""}</div></div><span>\u203A</span></button>`).join("")}</div>
  </section>`}function Et(t,a,s=64,n="var(--accent)"){const o=s/2-6,r=2*Math.PI*o,i=Math.min(1,t/a);return`<svg class="ring" width="${s}" height="${s}" viewBox="0 0 ${s} ${s}">
    <circle cx="${s/2}" cy="${s/2}" r="${o}" fill="none" stroke="var(--card2)" stroke-width="6"/>
    <circle cx="${s/2}" cy="${s/2}" r="${o}" fill="none" stroke="${n}" stroke-width="6" stroke-linecap="round"
      stroke-dasharray="${r}" stroke-dashoffset="${r*(1-i)}" transform="rotate(-90 ${s/2} ${s/2})"/>
    <text x="50%" y="52%" text-anchor="middle" dominant-baseline="middle" fill="var(--text)" font-size="${s*.28}" font-weight="800">${t}</text>
  </svg>`}function jt(){return e.duos.length<2?"":`<div class="buddies">
    ${e.duos.map(t=>`<button class="bpill ${t.id===e.active?"on":""}" data-a="duo" data-id="${t.id}">
      <span class="avatar ${t.buddy?C(t):"x"}">${p(t.buddy?P(t.buddy.name):"+")}</span>
      <span>${p(t.buddy?t.buddy.name:"Invite")}</span>
      ${t.buddy?`<small>\u{1F525}${z(V(t))}</small>`:""}</button>`).join("")}
    <button class="bpill add" data-a="tab" data-t="me">\uFF0B Add</button>
  </div>`}function Ot(t,a,s){const n=M(),o=x(),r=(m,c,l)=>`<div class="av-wrap"><div class="avatar ${l} ${c?"done":""}">${p(P(m))}${c?"<em>\u2713</em>":""}</div><div class="av-name">${p(m)}</div></div>`,i=n?a&&s?"Both done today. Streak secured! \u{1F389}":a?`Waiting on ${p(n.name)}`:s?`${p(n.name)} is done. Your turn!`:"Neither of you has logged yet":"Waiting for your buddy to join";return`<section class="card hero">
    <div class="flame ${t>0?"lit":""}">\u{1F525}</div>
    <div class="big">${t}</div>
    <div class="mute">day duo streak</div>
    <div class="duo">
      ${r(e.me.name,a,"a")}
      <div class="link ${a&&s?"on":""}"></div>
      ${r(n?.name||"?",s,n?C(o):"x")}
    </div>
    <div class="msg">${i}</div>
  </section>`}function Pt(t,a){const s=M(),n=x();if(!s)return`<section class="card glass center">
      <h3>Invite your buddy</h3>
      <p class="mute">Send this code to one friend. They create an account and choose "Join".</p>
      <div class="code">${p(n?.code||"")}</div>
      <button class="ghost" data-a="copyCode" data-code="${p(n?.code||"")}">Copy code</button>
    </section>`;const o=e.duos.filter(c=>c.buddy),r=Z(),i=k().slice(0,7),m=new Set(e.workouts.filter(c=>c.user_id===e.me.id&&c.type==="Rest day"&&c.day.slice(0,7)===i).map(c=>c.day)).size;return`${Mt()}<section class="card glass">
    <h3>Log a workout</h3>
    <label class="import-btn">\u{1F4E5} Import from Lyfta<input type="file" name="lyfta" accept=".csv,text/csv,text/comma-separated-values,application/vnd.ms-excel,text/plain"></label>
    <div class="chips">${Y.map(([c,l])=>`<button class="chip ${e.type===c?"on":""}" data-a="type" data-t="${c}">${l} ${c}</button>`).join("")}</div>
    <input name="minutes" type="number" inputmode="decimal" step="any" min="0" max="500000" placeholder="${p(A[e.type][1])}" value="${p(e.form.minutes)}">
    <textarea name="notes" placeholder="What did you do? (optional)" style="min-height:${e.form.notes.length>120?170:70}px">${p(e.form.notes)}</textarea>
    ${e.preview?`<img class="preview" src="${e.preview}">`:""}
    <label class="photo-btn">${e.file?"\u{1F4F7} Change photo":`\u{1F4F7} Add a photo (+${N} XP)`}<input type="file" name="photo" accept="image/*"></label>
    ${o.length>1?`<div class="sharebar"><span class="mute">Share with</span>
      ${o.map(c=>`<button class="chip ${r.includes(c.id)?"on":""}" data-a="share" data-id="${c.id}">${p(c.buddy.name)}</button>`).join("")}</div>`:""}
    ${e.form.day&&e.form.day!==k()?`<div class="daybar">\u{1F4C5} Logging for ${ot(e.form.day)} <button class="small ghost" data-a="clearDay">Use today</button></div>`:""}
    <button class="primary" data-a="save" ${e.busy||!r.length?"disabled":""}>${e.busy?"Saving...":"Save workout"}</button>
  </section>
  <div class="row" style="gap:10px;align-items:stretch">
    <button class="ghost" data-a="rest" ${m>=2||!r.length?"disabled":""}>\u{1F634} Rest day pass <span class="mute">(${Math.max(0,2-m)} left)</span></button>
    ${a?"":`<button class="ghost" data-a="nudge">\u{1F44B} Nudge ${p(s.name)}</button>`}
  </div>`}function Ct(){const t=L(e.active).slice(0,60);if(!t.length)return'<section class="card center mute">No workouts here yet. Log the first one!</section>';const a=M(),s=C(x());return t.map(n=>{const o=n.user_id===e.me.id,r=e.reactions.filter(l=>l.workout_id===n.id),i=r.find(l=>l.user_id===e.me.id),m=n.photo_path&&e.urls[n.photo_path],c=o?e.me.name:a?.name||"Buddy";return`<article class="card post">
      <div class="head between">
        <div class="row" style="gap:10px;flex:none">
          <div class="avatar sm ${o?"a":s}">${p(P(c))}</div>
          <div><strong>${p(c)}</strong><div class="mute" style="font-size:12px">${new Date(n.created_at).toLocaleString([],{day:"numeric",month:"short",hour:"numeric",minute:"2-digit"})}</div></div>
        </div>
        ${o?`<button class="small ghost" data-a="del" data-id="${n.id}">Remove</button>`:""}
      </div>
      ${m?`<img src="${m}" loading="lazy">`:""}
      <div class="body">
        <div class="tag">${pt(n.type)} ${p(n.type)}${H(n)?` \xB7 ${H(n)}`:""}${D(n)?` \xB7 <span class="xp">+${D(n)} XP</span>`:""}</div>
        ${n.notes?`<div style="margin-top:6px">${p(n.notes)}</div>`:""}
        <div class="reacts">${ut.map(l=>`<button class="react ${i?.emoji===l?"on":""}" data-a="react" data-id="${n.id}" data-e="${l}">${l}${r.filter(v=>v.emoji===l).length||""}</button>`).join("")}</div>
      </div>
    </article>`}).join("")}function Lt(t){const a=M(),s=x(),n=C(s);if(!a)return'<section class="card center mute">Stats appear once your buddy joins.</section>';const o=Q(e.me.id,s.id),r=Q(a.id,s.id),i=yt(t),m=o.weekXp>r.weekXp?"me":r.weekXp>o.weekXp?"b":"",c=Array.from({length:14},(d,u)=>O(k(),u-13)),l=d=>{const u=L(s.id).filter(g=>g.user_id===d);return c.map(g=>{const $=u.filter(E=>E.day===g);return`<div class="dot ${$.length?$.every(E=>E.type==="Rest day")?"rest":"on":""}"></div>`}).join("")},v={b:"var(--blue)",p:"#a78bfa",o:"#fb923c",k:"#f472b6"}[n];return`<section class="card glass">
    <h3>This week</h3>
    <div class="between" style="gap:10px">
      ${[["me",e.me.name,o,"var(--accent)"],["b",a.name,r,v]].map(([d,u,g,$])=>`
        <div class="center" style="flex:1">${Et(g.weekCount,q,84,$)}
          <div><strong>${p(u)}</strong></div>
          <div class="mute" style="font-size:13px">${g.weekPhotos} \u{1F4F7} \xB7 ${g.weekXp} XP${g.weekSteps?` \xB7 ${g.weekSteps.toLocaleString("en-IN")} steps`:""}${m===d?" \u{1F451}":""}</div></div>`).join("")}
    </div>
    <p class="mute center" style="margin:12px 0 0">Goal: ${q} workout days a week</p>
  </section>
  <section class="card glass">
    <h3>Level</h3>
    ${[[e.me.name,o,"a"],[a.name,r,n]].map(([d,u,g])=>`
      <div class="lvl"><div class="avatar sm ${g}">${p(P(d))}</div>
        <div style="flex:1"><div class="between"><strong>${p(d)} \xB7 Lv ${u.level}</strong><span class="mute">${u.xp} XP</span></div>
        <div class="bar"><i class="${g}" style="width:${100-u.toNext}%"></i></div></div></div>`).join("")}
  </section>
  <section class="card glass">
    <h3>Last 14 days</h3>
    <div class="grid"><span class="mute">${p(e.me.name).slice(0,7)}</span>${l(e.me.id)}</div>
    <div class="grid" style="margin-top:8px"><span class="mute">${p(a.name).slice(0,7)}</span>${l(a.id)}</div>
    <p class="mute" style="margin:10px 0 0;font-size:12px">Green = workout, yellow = rest day pass</p>
  </section>
  <section class="card glass">
    <h3>Duo badges \xB7 best streak ${i}</h3>
    <div class="badges">${mt.map(d=>`<div class="badge ${i>=d?"on":""}">${i>=d?"\u{1F3C6}":"\u{1F512}"} ${d} days</div>`).join("")}</div>
  </section>`}function Tt(){const t=/iphone|ipad|ipod/i.test(navigator.userAgent),a=window.matchMedia("(display-mode: standalone)").matches||navigator.standalone,s="PushManager"in window&&"Notification"in window,n=s&&Notification.permission==="granted";return`<section class="card glass stack">
    <h3>Your buddies</h3>
    ${e.duos.map(o=>`<div class="between buddy-row">
      <div class="row" style="gap:10px;flex:none"><div class="avatar sm ${o.buddy?C(o):"x"}">${p(o.buddy?P(o.buddy.name):"?")}</div>
        <div><strong>${p(o.buddy?o.buddy.name:"Waiting for a friend")}</strong>
        ${o.buddy?"":`<div class="mute" style="font-size:13px">Code <b style="letter-spacing:.12em">${p(o.code)}</b></div>`}</div></div>
      ${o.buddy?"":`<button class="small ghost" data-a="copyCode" data-code="${p(o.code)}">Copy</button>`}
    </div>`).join("")}
    <button class="primary" data-a="addBuddy">\u2795 Add another buddy</button>
    <p class="mute" style="margin:0;font-size:13px">Each buddy gets their own private duo. Nobody can see who else you train with.</p>
  </section>
  <section class="card glass stack">
    <h3>Join a friend's duo</h3>
    <input id="code" placeholder="6 letter code" maxlength="6" style="text-transform:uppercase;letter-spacing:.2em;text-align:center">
    <button class="ghost" data-a="joinMore">Join</button>
  </section>
  <section class="card glass stack">
    <h3>Notifications</h3>
    ${t&&!a?'<p class="mute" style="margin:0">On iPhone: tap Share, then <strong>Add to Home Screen</strong>, and open BuddyFit from your home screen. Then come back here to turn on notifications.</p>':""}
    ${s?`<button class="${n?"ghost":"primary"}" data-a="push">${n?"\u2705 Notifications on (tap to refresh)":"\u{1F514} Turn on notifications"}</button>`:'<p class="mute" style="margin:0">This browser does not support notifications.</p>'}
  </section>
  <button class="danger" data-a="signout">Sign out</button>`}function b(){if(!e.me||!e.duos.length)return;const t=x(),a=M(),s=t?T(e.me.id,t.id):new Set,n=a?T(a.id,t.id):new Set,o=t?V(t):new Set,r=k(),i=s.has(r),m=n.has(r),c=e.tab==="today"?Pt(i,m):e.tab==="feed"?Ct():e.tab==="stats"?Lt(o):Tt(),l=new Date().getHours(),v=l<12?"Good morning":l<17?"Good afternoon":"Good evening",d=e.tab!=="me";_.innerHTML=`
    ${e.tab==="today"?`<p class="hello">${v}, <strong>${p(e.me.name)}</strong></p>`:""}
    ${d?jt():""}
    ${e.tab==="today"||e.tab==="stats"?Ot(z(o),i,m):""}
    ${c}
    <nav><div class="in">${[["today","\u26A1","Today"],["feed","\u{1F4F8}","Feed"],["stats","\u{1F4CA}","Stats"],["me","\u{1F464}","Me"]].map(([u,g,$])=>`<button class="${e.tab===u?"on":""}" data-a="tab" data-t="${u}"><span>${g}</span>${$}</button>`).join("")}</div></nav>`}async function Nt(t){let a;try{a=await createImageBitmap(t,{imageOrientation:"from-image"})}catch{a=await createImageBitmap(t)}const s=Math.min(1,1280/Math.max(a.width,a.height)),n=document.createElement("canvas");return n.width=Math.round(a.width*s),n.height=Math.round(a.height*s),n.getContext("2d").drawImage(a,0,0,n.width,n.height),new Promise(o=>n.toBlob(o,"image/jpeg",.8))}function G(t,a){f.functions.invoke("notify",{body:{pair_id:t,text:a}}).catch(()=>{})}async function it(t=!1){if(e.busy)return;const a=Z();if(!a.length)return y("Pick a buddy to share with");if(!t&&!e.form.minutes&&!e.form.notes&&!e.file)return y("Add an amount, a note or a photo first");const s=t?k():e.form.day||k();if(!t&&e.form.notes&&e.workouts.some(n=>n.user_id===e.me.id&&n.day===s&&n.notes===e.form.notes))return y("This workout is already logged");e.busy=!0,b();try{let n=null;if(e.file&&!t){const d=await Nt(e.file);n=`${e.me.id}/${Date.now()}.jpg`;const{error:u}=await f.storage.from("photos").upload(n,d,{contentType:"image/jpeg"});if(u)throw u}const o=t?"min":U(e.type),r=t?0:Math.round((parseFloat(e.form.minutes)||0)*100)/100,i=o==="min"?Math.round(r):0,m=t?"Rest day":e.type,c=t?null:e.form.notes||null,{error:l}=await f.from("workouts").insert(a.map(d=>({pair_id:d,day:s,type:m,minutes:i,amount:r,unit:o,notes:c,photo_path:n})));if(l)throw l;const v=t?`${e.me.name} took a rest day pass \u{1F634}`:`${e.me.name} did ${m}${r?` (${H({amount:r,unit:o})})`:""}${n?" \u{1F4F8}":""} \u{1F4AA}`;a.forEach(d=>G(d,v)),e.file=null,e.preview=null,e.form={minutes:"",notes:"",day:null},await S(),ht(),y(t?"Rest day logged. Streaks safe.":n?`Logged with a photo! +${N} bonus XP \u{1F4F8}`:`Logged! Add a photo next time for +${N} XP \u{1F4F8}`)}catch(n){y(n.message||"Something went wrong")}e.busy=!1,b()}async function Dt(){try{const t=await navigator.serviceWorker.ready;if(await Notification.requestPermission()!=="granted")return y("Notifications were blocked");const s=Uint8Array.from(atob(F.replace(/-/g,"+").replace(/_/g,"/").padEnd(Math.ceil(F.length/4)*4,"=")),r=>r.charCodeAt(0)),n=await t.pushManager.getSubscription()||await t.pushManager.subscribe({userVisibleOnly:!0,applicationServerKey:s}),{error:o}=await f.from("push_subs").upsert({endpoint:n.endpoint,user_id:e.me.id,sub:n.toJSON()});if(o)throw o;y("Notifications are on \u{1F514}"),b()}catch(t){y(t.message||"Could not enable notifications")}}async function It(t,a){switch(t){case"tab":e.tab=a.t,b(),window.scrollTo(0,0);break;case"duo":e.active=a.id,b();break;case"type":U(a.t)!==U(e.type)&&(e.form.minutes=""),e.type=a.t,b();break;case"share":{const s=e.duos.filter(o=>o.buddy).map(o=>o.id),n=e.share?e.share.filter(o=>s.includes(o)):s.slice();e.share=n.includes(a.id)?n.filter(o=>o!==a.id):[...n,a.id],b();break}case"closePick":e.pickOpen=!1,b();break;case"clearDay":e.form.day=null,b();break;case"pick":{const s=e.imports[+a.i],n=(Date.parse(k())-Date.parse(s.date.slice(0,10)))/864e5;e.type="Gym",e.form.minutes=String(s.mins),e.form.notes=s.notes,e.form.day=n>=0&&n<=7?s.date.slice(0,10):null,e.pickOpen=!1,b(),y(e.form.day?"Filled in. Add a photo if you like, then save.":"Filled in. This session is older than 7 days, so it will log for today.");break}case"save":it(!1);break;case"rest":it(!0);break;case"nudge":G(e.active,`${e.me.name} is waiting for you. Time to move! \u{1F44B}`),y(`Nudge sent to ${M().name}`);break;case"push":Dt();break;case"copyCode":navigator.clipboard?.writeText(a.code),y("Code copied");break;case"signout":await f.auth.signOut();break;case"addBuddy":{const{data:s,error:n}=await f.rpc("create_pair",{p_name:e.me.name});if(n)return y(n.message);await S();const o=e.duos.find(r=>r.code===s);o&&(e.active=o.id),e.tab="today",b(),y("New duo created. Share the code with one friend.");break}case"joinMore":{const s=document.getElementById("code").value.trim();if(!s)return y("Enter the code");const{error:n}=await f.rpc("join_pair",{p_name:e.me.name,p_code:s});if(n)return y(n.message);const o=e.duos.map(i=>i.id);await S();const r=e.duos.find(i=>!o.includes(i.id));r&&(e.active=r.id),e.tab="today",b(),y("Joined! \u{1F389}");break}case"del":{if(!confirm("Remove this entry from this buddy's feed?"))break;const s=e.workouts.find(o=>o.id===a.id);await f.from("workouts").delete().eq("id",a.id);const n=s?.photo_path&&e.workouts.some(o=>o.id!==a.id&&o.photo_path===s.photo_path);s?.photo_path&&!n&&f.storage.from("photos").remove([s.photo_path]),await S(),b();break}case"react":{const s=e.reactions.find(n=>n.workout_id===a.id&&n.user_id===e.me.id);if(s&&s.emoji===a.e?await f.from("reactions").delete().eq("workout_id",a.id).eq("user_id",e.me.id):await f.from("reactions").upsert({workout_id:a.id,user_id:e.me.id,emoji:a.e}),await S(),b(),!s||s.emoji!==a.e){const n=e.workouts.find(o=>o.id===a.id);n&&n.user_id!==e.me.id&&G(n.pair_id,`${e.me.name} reacted ${a.e} to your ${n.type}`)}break}case"signin":case"signup":{const s=document.getElementById("email").value.trim(),n=document.getElementById("password").value;if(!s||n.length<6)return e.authMsg="Enter an email and a password of 6+ characters",B();const o=t==="signin"?f.auth.signInWithPassword:f.auth.signUp,{data:r,error:i}=await o.call(f.auth,{email:s,password:n});if(i)return e.authMsg=i.message,B();t==="signup"&&!r.session&&(e.authMsg="Check your email to confirm, then sign in.",B());break}case"createPair":{const s=document.getElementById("name").value.trim();if(!s)return y("Enter your name first");const{error:n}=await f.rpc("create_pair",{p_name:s});if(n)return y(n.message);await I();break}case"joinPair":{const s=document.getElementById("name").value.trim(),n=document.getElementById("code").value.trim();if(!s||!n)return y("Enter your name and the code");const{error:o}=await f.rpc("join_pair",{p_name:s,p_code:n});if(o)return y(o.message);await I();break}}}_.addEventListener("click",t=>{const a=t.target.closest("[data-a]");a&&It(a.dataset.a,a.dataset)}),_.addEventListener("input",t=>{t.target.name==="minutes"&&(e.form.minutes=t.target.value),t.target.name==="notes"&&(e.form.notes=t.target.value)}),_.addEventListener("change",t=>{if(t.target.name==="lyfta"){const a=t.target.files[0];if(!a)return;a.text().then(s=>{try{if(e.imports=xt(s),!e.imports.length)throw new Error("No workouts found in that file");e.pickOpen=!0,b(),window.scrollTo(0,0)}catch(n){y(n.message||"Could not read that file")}});return}t.target.name==="photo"&&(e.file=t.target.files[0]||null,e.preview&&URL.revokeObjectURL(e.preview),e.preview=e.file?URL.createObjectURL(e.file):null,b())}),wt();
