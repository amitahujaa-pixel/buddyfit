import{createClient as at}from"https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm";import{SUPABASE_URL as st,SUPABASE_ANON_KEY as nt,VAPID_PUBLIC_KEY as A}from"./config.js";const h=at(st,nt),_=document.getElementById("app"),U=[["Gym","\u{1F3CB}\uFE0F"],["Run","\u{1F3C3}"],["Walk","\u{1F6B6}"],["Cycling","\u{1F6B4}"],["Yoga","\u{1F9D8}"],["Sports","\u{1F3F8}"],["Swim","\u{1F3CA}"],["Other","\u26A1"]],ot=["\u{1F525}","\u{1F4AA}","\u{1F44F}"],W=5,it=[3,7,14,30,60,100],H=["b","p","o","k"],e={user:null,me:null,duos:[],active:null,share:null,workouts:[],reactions:[],urls:{},tab:"today",type:"Gym",busy:!1,form:{minutes:"",notes:"",day:null},file:null,preview:null,imports:null,pickOpen:!1,authMsg:""},f=t=>String(t??"").replace(/[&<>"']/g,a=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[a]),I=t=>`${t.getFullYear()}-${String(t.getMonth()+1).padStart(2,"0")}-${String(t.getDate()).padStart(2,"0")}`,k=()=>I(new Date),C=(t,a)=>{const[s,n,o]=t.split("-").map(Number);return I(new Date(s,n-1,o+a))},rt=t=>(U.find(a=>a[0]===t)||[,t==="Rest day"?"\u{1F634}":"\u26A1"])[1],L=t=>(t||"?").trim().slice(0,1).toUpperCase();let G;function y(t){const a=document.getElementById("toast");a.textContent=t,a.classList.add("show"),clearTimeout(G),G=setTimeout(()=>a.classList.remove("show"),2600)}function ct(){const t=["#34d399","#fbbf24","#60a5fa","#f472b6","#a78bfa"];for(let a=0;a<36;a++){const s=document.createElement("i");s.className="confetti",s.style.left=50+(Math.random()*20-10)+"%",s.style.background=t[a%t.length],s.style.setProperty("--dx",Math.random()*300-150+"px"),s.style.setProperty("--dy",Math.random()*-320-80+"px"),s.style.setProperty("--rot",Math.random()*720-360+"deg"),document.body.appendChild(s),setTimeout(()=>s.remove(),1400)}}const x=()=>e.duos.find(t=>t.id===e.active)||null,M=()=>x()?.buddy||null,dt=t=>Math.max(0,e.duos.indexOf(t)),O=t=>H[dt(t)%H.length],T=t=>e.workouts.filter(a=>a.pair_id===t),N=(t,a)=>new Set(T(a).filter(s=>s.user_id===t).map(s=>s.day));function Y(t){if(!t.buddy)return new Set;const a=N(e.me.id,t.id),s=N(t.buddy.id,t.id);return new Set([...a].filter(n=>s.has(n)))}function F(t){let a=k();t.has(a)||(a=C(a,-1));let s=0;for(;t.has(a);)s++,a=C(a,-1);return s}function lt(t){let a=0;for(const s of t){if(t.has(C(s,-1)))continue;let n=0,o=s;for(;t.has(o);)n++,o=C(o,1);a=Math.max(a,n)}return a}const P=t=>t.type==="Rest day"?0:10+(t.photo_path?5:0)+Math.floor((t.minutes||0)/10);function ut(){const t=new Date;return t.setDate(t.getDate()-(t.getDay()+6)%7),I(t)}function q(t,a){const s=T(a).filter(i=>i.user_id===t),n=ut(),o=s.filter(i=>i.day>=n&&i.type!=="Rest day"),c=s.reduce((i,m)=>i+P(m),0);return{weekCount:new Set(o.map(i=>i.day)).size,weekMin:o.reduce((i,m)=>i+(m.minutes||0),0),weekXp:o.reduce((i,m)=>i+P(m),0),xp:c,level:Math.floor(c/100)+1,toNext:100-c%100}}function J(){const t=e.duos.filter(a=>a.buddy).map(a=>a.id);return e.share?t.filter(a=>e.share.includes(a)):t}async function mt(){const{data:t}=await h.from("profiles").select("*").eq("id",e.user.id).maybeSingle();e.me=t}async function S(){const[t,a,s,n,o]=await Promise.all([h.from("members").select("pair_id,user_id"),h.from("pairs").select("*"),h.from("profiles").select("id,name"),h.from("workouts").select("*").order("created_at",{ascending:!1}).limit(3e3),h.from("reactions").select("*")]),c=t.data||[],i=Object.fromEntries((s.data||[]).map(r=>[r.id,r.name]));e.duos=(a.data||[]).sort((r,d)=>String(r.created_at).localeCompare(String(d.created_at))).map(r=>{const d=c.find(b=>b.pair_id===r.id&&b.user_id!==e.me.id);return{id:r.id,code:r.code,buddy:d?{id:d.user_id,name:i[d.user_id]||"Buddy"}:null}}),e.duos.find(r=>r.id===e.active)||(e.active=(e.duos.find(r=>r.buddy)||e.duos[0])?.id||null),e.workouts=n.data||[],e.reactions=o.data||[];const m=[...new Set(e.workouts.filter(r=>r.photo_path&&!e.urls[r.photo_path]).slice(0,60).map(r=>r.photo_path))];if(m.length){const{data:r}=await h.storage.from("photos").createSignedUrls(m,3600);(r||[]).forEach(d=>{d.signedUrl&&(e.urls[d.path]=d.signedUrl)})}}let X;function pt(){if(X)return;let t;const a=()=>{clearTimeout(t),t=setTimeout(async()=>{await S(),g()},400)};X=h.channel("buddyfit").on("postgres_changes",{event:"*",schema:"public",table:"workouts"},a).on("postgres_changes",{event:"*",schema:"public",table:"reactions"},a).on("postgres_changes",{event:"*",schema:"public",table:"members"},a).subscribe()}document.addEventListener("visibilitychange",async()=>{document.visibilityState==="visible"&&e.me&&(await S(),g())});async function D(){if(!e.user)return B();if(await mt(),!e.me||(await S(),!e.duos.length))return V();pt(),g()}async function ft(){"serviceWorker"in navigator&&navigator.serviceWorker.register("sw.js").catch(()=>{});const{data:{session:t}}=await h.auth.getSession();e.user=t?.user??null,h.auth.onAuthStateChange((a,s)=>{const n=s?.user??null;(n?.id??null)!==(e.user?.id??null)&&(e.user=n,e.me=null,e.duos=[],D())}),await D()}function K(){return'<div class="logo"><span class="bolt">\u26A1</span> Buddy<b>Fit</b></div><p class="mute center" style="margin:0 0 22px">Two people. One streak. No excuses.</p>'}function B(){_.innerHTML=`${K()}
  <div class="card glass stack">
    <input id="email" type="email" placeholder="Email" autocomplete="email">
    <input id="password" type="password" placeholder="Password (6+ characters)" autocomplete="current-password">
    ${e.authMsg?`<p class="mute center">${f(e.authMsg)}</p>`:""}
    <button class="primary" data-a="signin">Sign in</button>
    <button class="ghost" data-a="signup">Create account</button>
  </div>`}function V(){_.innerHTML=`${K()}
  <div class="card glass stack">
    <h3>Your name</h3>
    <input id="name" placeholder="What should your buddy see?" maxlength="20" value="${f(e.me?.name||"")}">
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
  </div>`}function ht(t){const a=[];let s=[],n="",o=!1;for(let c=0;c<t.length;c++){const i=t[c];o?i==='"'?t[c+1]==='"'?(n+='"',c++):o=!1:n+=i:i==='"'?o=!0:i===","?(s.push(n),n=""):i===`
`?(s.push(n),a.push(s),s=[],n=""):i!=="\r"&&(n+=i)}return(n||s.length)&&(s.push(n),a.push(s)),a}const Q=t=>{const a=parseFloat(t);return Number.isFinite(a)?a:null},Z=t=>{if(!t||t==="null")return 0;const a=String(t).split(":").map(Number);return a.some(Number.isNaN)?0:a.length===3?a[0]*3600+a[1]*60+a[2]:a.length===2?a[0]*60+a[1]:0},yt=/treadmill|bike|elliptical|walk|jumping jack|run|cycl/i;function gt(t){const a=[],s={};for(const u of t.sets)u.ex&&(s[u.ex]||(s[u.ex]=[],a.push(u.ex)),s[u.ex].push(u));let n=0,o=0,c=0,i=!1,m=!1;const r=a.map(u=>{const v=s[u];if(yt.test(u)&&v.every(p=>p.sec>0)){const p=v.reduce((w,E)=>w+E.sec,0);return c+=p,/bike|cycl/i.test(u)?i=!0:m=!0,`${u} ${Math.floor(p/60)}:${String(p%60).padStart(2,"0")}`}const $=[];for(const p of v){const w=`${p.w??""}|${p.reps??""}|${p.sec}`,E=$[$.length-1];E&&E.k===w?E.n++:$.push({k:w,n:1,w:p.w,reps:p.reps,sec:p.sec})}const j=v.filter(p=>p.reps||p.w||p.sec);o+=j.length,n+=v.reduce((p,w)=>p+(w.w||0)*(w.reps||0),0);const et=$.map(p=>{const w=p.n>1?`${p.n}x`:"";return p.sec&&!p.reps?`${Math.floor(p.sec/60)}:${String(p.sec%60).padStart(2,"0")}`:p.w?`${w}${p.reps??""} @${p.w}kg`:`${w}${p.reps??""}`}).join(", ");return`${u} ${et}`});let d=Math.round(t.dur/60);t.dur<300&&c&&(d=Math.round(c/60)),d<1&&(d="");const b=o>0?"Gym":i?"Cycling":m?"Walk":"Gym",l=`${t.title}${o?` \xB7 ${o} sets`:""}${n?` \xB7 ${Math.round(n).toLocaleString("en-IN")} kg total`:""}`;return{title:t.title,date:t.date,mins:d,type:b,sets:o,notes:`${l}
${r.join(", ")}`}}function bt(t){const a=ht(t.replace(/^﻿/,"")).filter(l=>l.length>1);if(!a.length)throw new Error("That file is empty");const s=a.shift().map(l=>l.trim().toLowerCase()),[n,o,c,i,m,r,d]=["title","date","duration","exercise","weight","reps","time"].map(l=>s.indexOf(l));if([n,o,i].some(l=>l<0))throw new Error("This does not look like a Lyfta export");const b=new Map;for(const l of a){const u=`${l[n]}|${l[o]}`;b.has(u)||b.set(u,{title:(l[n]||"Workout").trim(),date:l[o],dur:Z(l[c]),sets:[]}),b.get(u).sets.push({ex:(l[i]||"").trim(),w:Q(l[m]),reps:Q(l[r]),sec:Z(l[d])})}return[...b.values()].map(gt).sort((l,u)=>u.date.localeCompare(l.date))}const z=t=>new Date(`${t.slice(0,10)}T12:00:00`).toLocaleDateString([],{weekday:"short",day:"numeric",month:"short"});function vt(){return!e.pickOpen||!e.imports?"":`<section class="card glass">
    <div class="between" style="margin-bottom:10px"><h3 style="margin:0">Pick a Lyfta session</h3><button class="small ghost" data-a="closePick">Close</button></div>
    <div class="picks">${e.imports.slice(0,10).map((t,a)=>`<button class="pick" data-a="pick" data-i="${a}">
      <div><strong>${f(t.title)}</strong><div class="mute">${z(t.date)} \xB7 ${t.mins||"?"} min${t.sets?` \xB7 ${t.sets} sets`:""}</div></div><span>\u203A</span></button>`).join("")}</div>
  </section>`}function $t(t,a,s=64,n="var(--accent)"){const o=s/2-6,c=2*Math.PI*o,i=Math.min(1,t/a);return`<svg class="ring" width="${s}" height="${s}" viewBox="0 0 ${s} ${s}">
    <circle cx="${s/2}" cy="${s/2}" r="${o}" fill="none" stroke="var(--card2)" stroke-width="6"/>
    <circle cx="${s/2}" cy="${s/2}" r="${o}" fill="none" stroke="${n}" stroke-width="6" stroke-linecap="round"
      stroke-dasharray="${c}" stroke-dashoffset="${c*(1-i)}" transform="rotate(-90 ${s/2} ${s/2})"/>
    <text x="50%" y="52%" text-anchor="middle" dominant-baseline="middle" fill="var(--text)" font-size="${s*.28}" font-weight="800">${t}</text>
  </svg>`}function wt(){return e.duos.length<2?"":`<div class="buddies">
    ${e.duos.map(t=>`<button class="bpill ${t.id===e.active?"on":""}" data-a="duo" data-id="${t.id}">
      <span class="avatar ${t.buddy?O(t):"x"}">${f(t.buddy?L(t.buddy.name):"+")}</span>
      <span>${f(t.buddy?t.buddy.name:"Invite")}</span>
      ${t.buddy?`<small>\u{1F525}${F(Y(t))}</small>`:""}</button>`).join("")}
    <button class="bpill add" data-a="tab" data-t="me">\uFF0B Add</button>
  </div>`}function kt(t,a,s){const n=M(),o=x(),c=(m,r,d)=>`<div class="av-wrap"><div class="avatar ${d} ${r?"done":""}">${f(L(m))}${r?"<em>\u2713</em>":""}</div><div class="av-name">${f(m)}</div></div>`,i=n?a&&s?"Both done today. Streak secured! \u{1F389}":a?`Waiting on ${f(n.name)}`:s?`${f(n.name)} is done. Your turn!`:"Neither of you has logged yet":"Waiting for your buddy to join";return`<section class="card hero">
    <div class="flame ${t>0?"lit":""}">\u{1F525}</div>
    <div class="big">${t}</div>
    <div class="mute">day duo streak</div>
    <div class="duo">
      ${c(e.me.name,a,"a")}
      <div class="link ${a&&s?"on":""}"></div>
      ${c(n?.name||"?",s,n?O(o):"x")}
    </div>
    <div class="msg">${i}</div>
  </section>`}function St(t,a){const s=M(),n=x();if(!s)return`<section class="card glass center">
      <h3>Invite your buddy</h3>
      <p class="mute">Send this code to one friend. They create an account and choose "Join".</p>
      <div class="code">${f(n?.code||"")}</div>
      <button class="ghost" data-a="copyCode" data-code="${f(n?.code||"")}">Copy code</button>
    </section>`;const o=e.duos.filter(r=>r.buddy),c=J(),i=k().slice(0,7),m=new Set(e.workouts.filter(r=>r.user_id===e.me.id&&r.type==="Rest day"&&r.day.slice(0,7)===i).map(r=>r.day)).size;return`${vt()}<section class="card glass">
    <h3>Log a workout</h3>
    <label class="import-btn">\u{1F4E5} Import from Lyfta<input type="file" name="lyfta" accept=".csv,text/csv,text/comma-separated-values,application/vnd.ms-excel,text/plain"></label>
    <div class="chips">${U.map(([r,d])=>`<button class="chip ${e.type===r?"on":""}" data-a="type" data-t="${r}">${d} ${r}</button>`).join("")}</div>
    <input name="minutes" type="number" inputmode="numeric" min="0" max="600" placeholder="Minutes" value="${f(e.form.minutes)}">
    <textarea name="notes" placeholder="What did you do? (optional)" style="min-height:${e.form.notes.length>120?170:70}px">${f(e.form.notes)}</textarea>
    ${e.preview?`<img class="preview" src="${e.preview}">`:""}
    <label class="photo-btn">${e.file?"\u{1F4F7} Change photo":"\u{1F4F7} Add a photo"}<input type="file" name="photo" accept="image/*"></label>
    ${o.length>1?`<div class="sharebar"><span class="mute">Share with</span>
      ${o.map(r=>`<button class="chip ${c.includes(r.id)?"on":""}" data-a="share" data-id="${r.id}">${f(r.buddy.name)}</button>`).join("")}</div>`:""}
    ${e.form.day&&e.form.day!==k()?`<div class="daybar">\u{1F4C5} Logging for ${z(e.form.day)} <button class="small ghost" data-a="clearDay">Use today</button></div>`:""}
    <button class="primary" data-a="save" ${e.busy||!c.length?"disabled":""}>${e.busy?"Saving...":"Save workout"}</button>
  </section>
  <div class="row" style="gap:10px;align-items:stretch">
    <button class="ghost" data-a="rest" ${m>=2||!c.length?"disabled":""}>\u{1F634} Rest day pass <span class="mute">(${Math.max(0,2-m)} left)</span></button>
    ${a?"":`<button class="ghost" data-a="nudge">\u{1F44B} Nudge ${f(s.name)}</button>`}
  </div>`}function _t(){const t=T(e.active).slice(0,60);if(!t.length)return'<section class="card center mute">No workouts here yet. Log the first one!</section>';const a=M(),s=O(x());return t.map(n=>{const o=n.user_id===e.me.id,c=e.reactions.filter(d=>d.workout_id===n.id),i=c.find(d=>d.user_id===e.me.id),m=n.photo_path&&e.urls[n.photo_path],r=o?e.me.name:a?.name||"Buddy";return`<article class="card post">
      <div class="head between">
        <div class="row" style="gap:10px;flex:none">
          <div class="avatar sm ${o?"a":s}">${f(L(r))}</div>
          <div><strong>${f(r)}</strong><div class="mute" style="font-size:12px">${new Date(n.created_at).toLocaleString([],{day:"numeric",month:"short",hour:"numeric",minute:"2-digit"})}</div></div>
        </div>
        ${o?`<button class="small ghost" data-a="del" data-id="${n.id}">Remove</button>`:""}
      </div>
      ${m?`<img src="${m}" loading="lazy">`:""}
      <div class="body">
        <div class="tag">${rt(n.type)} ${f(n.type)}${n.minutes?` \xB7 ${n.minutes} min`:""}${P(n)?` \xB7 <span class="xp">+${P(n)} XP</span>`:""}</div>
        ${n.notes?`<div style="margin-top:6px">${f(n.notes)}</div>`:""}
        <div class="reacts">${ot.map(d=>`<button class="react ${i?.emoji===d?"on":""}" data-a="react" data-id="${n.id}" data-e="${d}">${d}${c.filter(b=>b.emoji===d).length||""}</button>`).join("")}</div>
      </div>
    </article>`}).join("")}function xt(t){const a=M(),s=x(),n=O(s);if(!a)return'<section class="card center mute">Stats appear once your buddy joins.</section>';const o=q(e.me.id,s.id),c=q(a.id,s.id),i=lt(t),m=o.weekMin>c.weekMin?"me":c.weekMin>o.weekMin?"b":"",r=Array.from({length:14},(l,u)=>C(k(),u-13)),d=l=>{const u=T(s.id).filter(v=>v.user_id===l);return r.map(v=>{const $=u.filter(j=>j.day===v);return`<div class="dot ${$.length?$.every(j=>j.type==="Rest day")?"rest":"on":""}"></div>`}).join("")},b={b:"var(--blue)",p:"#a78bfa",o:"#fb923c",k:"#f472b6"}[n];return`<section class="card glass">
    <h3>This week</h3>
    <div class="between" style="gap:10px">
      ${[["me",e.me.name,o,"var(--accent)"],["b",a.name,c,b]].map(([l,u,v,$])=>`
        <div class="center" style="flex:1">${$t(v.weekCount,W,84,$)}
          <div><strong>${f(u)}</strong></div>
          <div class="mute" style="font-size:13px">${v.weekMin} min \xB7 ${v.weekXp} XP${m===l?" \u{1F451}":""}</div></div>`).join("")}
    </div>
    <p class="mute center" style="margin:12px 0 0">Goal: ${W} workout days a week</p>
  </section>
  <section class="card glass">
    <h3>Level</h3>
    ${[[e.me.name,o,"a"],[a.name,c,n]].map(([l,u,v])=>`
      <div class="lvl"><div class="avatar sm ${v}">${f(L(l))}</div>
        <div style="flex:1"><div class="between"><strong>${f(l)} \xB7 Lv ${u.level}</strong><span class="mute">${u.xp} XP</span></div>
        <div class="bar"><i class="${v}" style="width:${100-u.toNext}%"></i></div></div></div>`).join("")}
  </section>
  <section class="card glass">
    <h3>Last 14 days</h3>
    <div class="grid"><span class="mute">${f(e.me.name).slice(0,7)}</span>${d(e.me.id)}</div>
    <div class="grid" style="margin-top:8px"><span class="mute">${f(a.name).slice(0,7)}</span>${d(a.id)}</div>
    <p class="mute" style="margin:10px 0 0;font-size:12px">Green = workout, yellow = rest day pass</p>
  </section>
  <section class="card glass">
    <h3>Duo badges \xB7 best streak ${i}</h3>
    <div class="badges">${it.map(l=>`<div class="badge ${i>=l?"on":""}">${i>=l?"\u{1F3C6}":"\u{1F512}"} ${l} days</div>`).join("")}</div>
  </section>`}function Mt(){const t=/iphone|ipad|ipod/i.test(navigator.userAgent),a=window.matchMedia("(display-mode: standalone)").matches||navigator.standalone,s="PushManager"in window&&"Notification"in window,n=s&&Notification.permission==="granted";return`<section class="card glass stack">
    <h3>Your buddies</h3>
    ${e.duos.map(o=>`<div class="between buddy-row">
      <div class="row" style="gap:10px;flex:none"><div class="avatar sm ${o.buddy?O(o):"x"}">${f(o.buddy?L(o.buddy.name):"?")}</div>
        <div><strong>${f(o.buddy?o.buddy.name:"Waiting for a friend")}</strong>
        ${o.buddy?"":`<div class="mute" style="font-size:13px">Code <b style="letter-spacing:.12em">${f(o.code)}</b></div>`}</div></div>
      ${o.buddy?"":`<button class="small ghost" data-a="copyCode" data-code="${f(o.code)}">Copy</button>`}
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
  <button class="danger" data-a="signout">Sign out</button>`}function g(){if(!e.me||!e.duos.length)return;const t=x(),a=M(),s=t?N(e.me.id,t.id):new Set,n=a?N(a.id,t.id):new Set,o=t?Y(t):new Set,c=k(),i=s.has(c),m=n.has(c),r=e.tab==="today"?St(i,m):e.tab==="feed"?_t():e.tab==="stats"?xt(o):Mt(),d=new Date().getHours(),b=d<12?"Good morning":d<17?"Good afternoon":"Good evening",l=e.tab!=="me";_.innerHTML=`
    ${e.tab==="today"?`<p class="hello">${b}, <strong>${f(e.me.name)}</strong></p>`:""}
    ${l?wt():""}
    ${e.tab==="today"||e.tab==="stats"?kt(F(o),i,m):""}
    ${r}
    <nav><div class="in">${[["today","\u26A1","Today"],["feed","\u{1F4F8}","Feed"],["stats","\u{1F4CA}","Stats"],["me","\u{1F464}","Me"]].map(([u,v,$])=>`<button class="${e.tab===u?"on":""}" data-a="tab" data-t="${u}"><span>${v}</span>${$}</button>`).join("")}</div></nav>`}async function jt(t){let a;try{a=await createImageBitmap(t,{imageOrientation:"from-image"})}catch{a=await createImageBitmap(t)}const s=Math.min(1,1280/Math.max(a.width,a.height)),n=document.createElement("canvas");return n.width=Math.round(a.width*s),n.height=Math.round(a.height*s),n.getContext("2d").drawImage(a,0,0,n.width,n.height),new Promise(o=>n.toBlob(o,"image/jpeg",.8))}function R(t,a){h.functions.invoke("notify",{body:{pair_id:t,text:a}}).catch(()=>{})}async function tt(t=!1){if(e.busy)return;const a=J();if(!a.length)return y("Pick a buddy to share with");if(!t&&!e.form.minutes&&!e.form.notes&&!e.file)return y("Add minutes, a note or a photo first");const s=t?k():e.form.day||k();if(!t&&e.form.notes&&e.workouts.some(n=>n.user_id===e.me.id&&n.day===s&&n.notes===e.form.notes))return y("This workout is already logged");e.busy=!0,g();try{let n=null;if(e.file&&!t){const d=await jt(e.file);n=`${e.me.id}/${Date.now()}.jpg`;const{error:b}=await h.storage.from("photos").upload(n,d,{contentType:"image/jpeg"});if(b)throw b}const o=t?0:parseInt(e.form.minutes,10)||0,c=t?"Rest day":e.type,i=t?null:e.form.notes||null,{error:m}=await h.from("workouts").insert(a.map(d=>({pair_id:d,day:s,type:c,minutes:o,notes:i,photo_path:n})));if(m)throw m;const r=t?`${e.me.name} took a rest day pass \u{1F634}`:`${e.me.name} did ${c}${o?` for ${o} min`:""} \u{1F4AA}`;a.forEach(d=>R(d,r)),e.file=null,e.preview=null,e.form={minutes:"",notes:"",day:null},await S(),ct(),y(t?"Rest day logged. Streaks safe.":"Logged! Nice work \u{1F525}")}catch(n){y(n.message||"Something went wrong")}e.busy=!1,g()}async function Et(){try{const t=await navigator.serviceWorker.ready;if(await Notification.requestPermission()!=="granted")return y("Notifications were blocked");const s=Uint8Array.from(atob(A.replace(/-/g,"+").replace(/_/g,"/").padEnd(Math.ceil(A.length/4)*4,"=")),c=>c.charCodeAt(0)),n=await t.pushManager.getSubscription()||await t.pushManager.subscribe({userVisibleOnly:!0,applicationServerKey:s}),{error:o}=await h.from("push_subs").upsert({endpoint:n.endpoint,user_id:e.me.id,sub:n.toJSON()});if(o)throw o;y("Notifications are on \u{1F514}"),g()}catch(t){y(t.message||"Could not enable notifications")}}async function Ct(t,a){switch(t){case"tab":e.tab=a.t,g(),window.scrollTo(0,0);break;case"duo":e.active=a.id,g();break;case"type":e.type=a.t,g();break;case"share":{const s=e.duos.filter(o=>o.buddy).map(o=>o.id),n=e.share?e.share.filter(o=>s.includes(o)):s.slice();e.share=n.includes(a.id)?n.filter(o=>o!==a.id):[...n,a.id],g();break}case"closePick":e.pickOpen=!1,g();break;case"clearDay":e.form.day=null,g();break;case"pick":{const s=e.imports[+a.i],n=(Date.parse(k())-Date.parse(s.date.slice(0,10)))/864e5;e.type=s.type,e.form.minutes=String(s.mins),e.form.notes=s.notes,e.form.day=n>=0&&n<=7?s.date.slice(0,10):null,e.pickOpen=!1,g(),y(e.form.day?"Filled in. Add a photo if you like, then save.":"Filled in. This session is older than 7 days, so it will log for today.");break}case"save":tt(!1);break;case"rest":tt(!0);break;case"nudge":R(e.active,`${e.me.name} is waiting for you. Time to move! \u{1F44B}`),y(`Nudge sent to ${M().name}`);break;case"push":Et();break;case"copyCode":navigator.clipboard?.writeText(a.code),y("Code copied");break;case"signout":await h.auth.signOut();break;case"addBuddy":{const{data:s,error:n}=await h.rpc("create_pair",{p_name:e.me.name});if(n)return y(n.message);await S();const o=e.duos.find(c=>c.code===s);o&&(e.active=o.id),e.tab="today",g(),y("New duo created. Share the code with one friend.");break}case"joinMore":{const s=document.getElementById("code").value.trim();if(!s)return y("Enter the code");const{error:n}=await h.rpc("join_pair",{p_name:e.me.name,p_code:s});if(n)return y(n.message);const o=e.duos.map(i=>i.id);await S();const c=e.duos.find(i=>!o.includes(i.id));c&&(e.active=c.id),e.tab="today",g(),y("Joined! \u{1F389}");break}case"del":{if(!confirm("Remove this entry from this buddy's feed?"))break;const s=e.workouts.find(o=>o.id===a.id);await h.from("workouts").delete().eq("id",a.id);const n=s?.photo_path&&e.workouts.some(o=>o.id!==a.id&&o.photo_path===s.photo_path);s?.photo_path&&!n&&h.storage.from("photos").remove([s.photo_path]),await S(),g();break}case"react":{const s=e.reactions.find(n=>n.workout_id===a.id&&n.user_id===e.me.id);if(s&&s.emoji===a.e?await h.from("reactions").delete().eq("workout_id",a.id).eq("user_id",e.me.id):await h.from("reactions").upsert({workout_id:a.id,user_id:e.me.id,emoji:a.e}),await S(),g(),!s||s.emoji!==a.e){const n=e.workouts.find(o=>o.id===a.id);n&&n.user_id!==e.me.id&&R(n.pair_id,`${e.me.name} reacted ${a.e} to your ${n.type}`)}break}case"signin":case"signup":{const s=document.getElementById("email").value.trim(),n=document.getElementById("password").value;if(!s||n.length<6)return e.authMsg="Enter an email and a password of 6+ characters",B();const o=t==="signin"?h.auth.signInWithPassword:h.auth.signUp,{data:c,error:i}=await o.call(h.auth,{email:s,password:n});if(i)return e.authMsg=i.message,B();t==="signup"&&!c.session&&(e.authMsg="Check your email to confirm, then sign in.",B());break}case"createPair":{const s=document.getElementById("name").value.trim();if(!s)return y("Enter your name first");const{error:n}=await h.rpc("create_pair",{p_name:s});if(n)return y(n.message);await D();break}case"joinPair":{const s=document.getElementById("name").value.trim(),n=document.getElementById("code").value.trim();if(!s||!n)return y("Enter your name and the code");const{error:o}=await h.rpc("join_pair",{p_name:s,p_code:n});if(o)return y(o.message);await D();break}}}_.addEventListener("click",t=>{const a=t.target.closest("[data-a]");a&&Ct(a.dataset.a,a.dataset)}),_.addEventListener("input",t=>{t.target.name==="minutes"&&(e.form.minutes=t.target.value),t.target.name==="notes"&&(e.form.notes=t.target.value)}),_.addEventListener("change",t=>{if(t.target.name==="lyfta"){const a=t.target.files[0];if(!a)return;a.text().then(s=>{try{if(e.imports=bt(s),!e.imports.length)throw new Error("No workouts found in that file");e.pickOpen=!0,g(),window.scrollTo(0,0)}catch(n){y(n.message||"Could not read that file")}});return}t.target.name==="photo"&&(e.file=t.target.files[0]||null,e.preview&&URL.revokeObjectURL(e.preview),e.preview=e.file?URL.createObjectURL(e.file):null,g())}),ft();
