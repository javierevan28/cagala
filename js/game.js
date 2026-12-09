// Cágala — lógica del juego. Cambios de esta versión: caca siempre opaca, PODER CAGADA, nuke mata gusanos, dificultad por jefe y hormiga que mira hacia donde camina.
// Requiere js/audio.js (define AUD) cargado antes.
// ===== SETUP: tamaño lógico del juego y referencias al DOM (todo por clase, sin IDs) =====
const W=800,H=500,qs=s=>document.querySelector(s),cv=qs('.game-canvas'),ctx=cv.getContext('2d');
let RES=1; // factor de resolución interna del canvas (se recalcula en resize() para verse nítido a pantalla completa)
cv.width=W;cv.height=H;
const isTouch=('ontouchstart' in window)||navigator.maxTouchPoints>0; // ¿pantalla táctil?
const wrapEl=qs('.wrap'),stageEl=qs('.stage'),rotateEl=qs('.rotate-msg');
if(isTouch)wrapEl.classList.add('touch-controls'); // muestra los paneles de botones
const IM=(s,w,h)=>{const i=new Image();i.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}">${s}</svg>`);return i};
const poopSvg=c=>`<ellipse cx="20" cy="32" rx="17" ry="8" fill="${c}" stroke="#2b160a" stroke-width="2.5"/><ellipse cx="20" cy="21" rx="12" ry="7" fill="${c}" stroke="#2b160a" stroke-width="2.5"/><path d="M12 11c0-6 8-7 9-10 4 3 8 6 7 10 0 4-4 5-8 5s-8-1-8-5z" fill="${c}" stroke="#2b160a" stroke-width="2.5"/><circle cx="15" cy="30" r="2.2" fill="#fff"/><circle cx="25" cy="30" r="2.2" fill="#fff"/><circle cx="15" cy="30.5" r="1" fill="#000"/><circle cx="25" cy="30.5" r="1" fill="#000"/><path d="M16 35q4 3 8 0" stroke="#2b160a" stroke-width="1.6" fill="none"/>`;
const FL=a=>`<ellipse cx="14" cy="12" rx="12" ry="8" fill="#cfe6f5" stroke="#1c1c1c" stroke-width="2" opacity=".85" transform="rotate(${-a} 14 12)"/><ellipse cx="36" cy="12" rx="12" ry="8" fill="#cfe6f5" stroke="#1c1c1c" stroke-width="2" opacity=".85" transform="rotate(${a} 36 12)"/>`;
const angry=c=>`<circle cx="19" cy="25" r="5.5" fill="${c}" stroke="#111" stroke-width="1.5"/><circle cx="31" cy="25" r="5.5" fill="${c}" stroke="#111" stroke-width="1.5"/><circle cx="19" cy="26" r="2" fill="#000"/><circle cx="31" cy="26" r="2" fill="#000"/><path d="M12 15L24 21M38 15L26 21" stroke="#111" stroke-width="3" stroke-linecap="round"/>`;
const fly=a=>IM(`${FL(a)}<ellipse cx="25" cy="28" rx="15" ry="13" fill="#555a64" stroke="#1c1c1c" stroke-width="2.5"/><path d="M14 34q11 8 22 0" stroke="#33363d" stroke-width="3" fill="none"/>${angry('#e5252a')}`,50,44);
const bee=(c,a,e='#fff')=>IM(`<defs><clipPath id="k"><ellipse cx="25" cy="28" rx="15" ry="13"/></clipPath></defs>${FL(a)}<ellipse cx="25" cy="28" rx="15" ry="13" fill="${c}"/><g clip-path="url(#k)" stroke="#1c1c1c" stroke-width="5"><path d="M33 12V44M42 12V44"/></g><ellipse cx="25" cy="28" rx="15" ry="13" fill="none" stroke="#1c1c1c" stroke-width="2.5"/>${angry(e)}<path d="M25 41v5" stroke="#1c1c1c" stroke-width="3"/>`,50,46);
const ant=(f,atk)=>{const L=f?[[38,40,32,54,34,66],[40,42,46,56,44,67],[42,40,54,52,58,63]]:[[38,40,28,52,24,64],[40,42,42,57,46,66],[42,40,52,54,52,66]];
 const legs=L.map(l=>`<path d="M${l[0]} ${l[1]}L${l[2]} ${l[3]}L${l[4]} ${l[5]}"/>`).join('');
 const head=`<g transform="rotate(${atk?-35:0} 46 34)"><path d="M52 12q-3-9 5-11" stroke="#2a1208" stroke-width="2.5" fill="none" stroke-linecap="round"/><circle cx="58" cy="1.5" r="2.2" fill="#2a1208"/><ellipse cx="56" cy="24" rx="15" ry="14" fill="#b8431f" stroke="#2a1208" stroke-width="2.5"/><ellipse cx="62" cy="22" rx="5" ry="5.5" fill="#fff" stroke="#2a1208" stroke-width="1.5"/><circle cx="64" cy="23" r="2.4" fill="#000"/><path d="M55 14L68 19" stroke="#2a1208" stroke-width="3" stroke-linecap="round"/>${atk?'<ellipse cx="68" cy="31" rx="4" ry="5" fill="#3a0f0a" stroke="#2a1208" stroke-width="1.5"/>':'<path d="M60 33q5 2 9-1" stroke="#2a1208" stroke-width="2.5" fill="none" stroke-linecap="round"/>'}</g>`;
 return IM(`<g stroke="#2e1608" stroke-width="3.5" fill="none" stroke-linecap="round" stroke-linejoin="round">${legs}</g><ellipse cx="20" cy="38" rx="18" ry="14" fill="#5b2a14" stroke="#2a1208" stroke-width="2.5"/><ellipse cx="16" cy="33" rx="8" ry="4" fill="#7a3d1e" opacity=".6"/><ellipse cx="40" cy="38" rx="10" ry="9" fill="#6b3118" stroke="#2a1208" stroke-width="2.5"/>${head}`,80,70)};
const bt=f=>{const o=f?4:-4;return IM(`<g stroke="#1c0f06" stroke-width="6" stroke-linecap="round" fill="none"><path d="M45 85L${35+o} 108M75 92L${75-o} 108M105 88L${115+o} 108"/></g><ellipse cx="85" cy="60" rx="62" ry="45" fill="#5a2f14" stroke="#1c0f06" stroke-width="4"/><path d="M85 16Q70 60 85 104" stroke="#1c0f06" stroke-width="3" fill="none"/><ellipse cx="60" cy="38" rx="22" ry="9" fill="#8a4c24" opacity=".6" transform="rotate(-25 60 38)"/><path d="M140 52Q165 48 168 70L150 84Z" fill="#2e180a" stroke="#1c0f06" stroke-width="3"/><ellipse cx="143" cy="64" rx="19" ry="17" fill="#3a1f0d" stroke="#1c0f06" stroke-width="3"/><ellipse cx="150" cy="60" rx="6" ry="5" fill="#fff"/><circle cx="152" cy="61" r="2.2" fill="#000"/><path d="M142 51L158 57" stroke="#000" stroke-width="3.5" stroke-linecap="round"/><path d="M150 78Q160 84 166 76" stroke="#000" stroke-width="3" fill="none"/>`,170,112)};
const sar=f=>IM(`<defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3f5f86"/><stop offset=".55" stop-color="#9fb8cc"/><stop offset="1" stop-color="#eef4f8"/></linearGradient></defs><path d="M22 48L2 ${f?18:30}L10 48L2 ${f?78:66}Z" fill="#3f5f86" stroke="#14202c" stroke-width="3" stroke-linejoin="round"/><path d="M70 20L90 4L110 21Z" fill="#3f5f86" stroke="#14202c" stroke-width="3" stroke-linejoin="round"/><path d="M90 76L100 92L116 76Z" fill="#6f8fa8" stroke="#14202c" stroke-width="3" stroke-linejoin="round"/><ellipse cx="88" cy="48" rx="74" ry="32" fill="url(#g)" stroke="#14202c" stroke-width="4"/><path d="M50 30q10 18 0 36M66 28q10 20 0 40M82 30q10 18 0 36M98 30q8 18 0 36" stroke="#6f8fa8" stroke-width="2" fill="none"/><path d="M118 26q10 22 0 44" stroke="#c0392b" stroke-width="4" fill="none"/><ellipse cx="140" cy="40" rx="8" ry="7" fill="#fff" stroke="#14202c" stroke-width="2"/><circle cx="142" cy="41" r="3.3" fill="#000"/><path d="M130 29L150 37" stroke="#000" stroke-width="4" stroke-linecap="round"/><path d="M148 54L164 58L156 66Z" fill="#fff" stroke="#14202c" stroke-width="2"/>`,170,95);
const qb=f=>{const a=f?35:10;return IM(`<defs><clipPath id="q"><ellipse cx="75" cy="72" rx="44" ry="38"/></clipPath></defs><ellipse cx="32" cy="42" rx="30" ry="17" fill="#cfe6f5" stroke="#1c1c1c" stroke-width="3" opacity=".85" transform="rotate(${-a} 32 42)"/><ellipse cx="118" cy="42" rx="30" ry="17" fill="#cfe6f5" stroke="#1c1c1c" stroke-width="3" opacity=".85" transform="rotate(${a} 118 42)"/><ellipse cx="75" cy="72" rx="44" ry="38" fill="#f6c617"/><g clip-path="url(#q)" stroke="#1c1c1c" stroke-width="9"><path d="M20 94H130M20 108H130"/></g><ellipse cx="75" cy="72" rx="44" ry="38" fill="none" stroke="#1c1c1c" stroke-width="4"/><path d="M70 108L75 119L80 108Z" fill="#1c1c1c"/><ellipse cx="58" cy="66" rx="10" ry="9" fill="#fff" stroke="#1c1c1c" stroke-width="2"/><ellipse cx="92" cy="66" rx="10" ry="9" fill="#fff" stroke="#1c1c1c" stroke-width="2"/><circle cx="60" cy="68" r="4" fill="#c00"/><circle cx="90" cy="68" r="4" fill="#c00"/><path d="M45 52L67 62M105 52L83 62" stroke="#000" stroke-width="5" stroke-linecap="round"/><path d="M62 86q13-9 26 0" stroke="#000" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M48 40L53 14L65 30L75 8L85 30L97 14L102 40Z" fill="#ffd23f" stroke="#7a5200" stroke-width="3" stroke-linejoin="round"/><circle cx="75" cy="24" r="4" fill="#e5252a"/><circle cx="57" cy="30" r="3" fill="#2a7fe5"/><circle cx="93" cy="30" r="3" fill="#2a7fe5"/>`,150,120)};
const igu=f=>{const o=f?5:-5;return IM(`<g stroke="#12301a" stroke-width="7" stroke-linecap="round" fill="none"><path d="M58 66L${52+o} 94M112 68L${120-o} 96"/></g><path d="M44 44Q14 38 2 74Q22 56 44 64Z" fill="#4caf50" stroke="#12301a" stroke-width="3" stroke-linejoin="round"/><ellipse cx="88" cy="52" rx="52" ry="24" fill="#5cc45a" stroke="#12301a" stroke-width="3.5"/><ellipse cx="88" cy="63" rx="40" ry="10" fill="#b7e08a" opacity=".7"/><path d="M50 32l6-14 6 14 6-14 6 14 6-14 6 14 6-14 6 14 6-14 6 14" fill="#2e7d32" stroke="#12301a" stroke-width="2.5" stroke-linejoin="round"/><path d="M125 34Q170 28 188 50Q182 68 150 72L125 68Z" fill="#6fd05e" stroke="#12301a" stroke-width="3.5" stroke-linejoin="round"/><path d="M150 68Q158 86 170 72Z" fill="#ff8aa0" stroke="#12301a" stroke-width="2"/><circle cx="150" cy="44" r="7" fill="#ffe45c" stroke="#12301a" stroke-width="2"/><ellipse cx="151" cy="44" rx="1.6" ry="5" fill="#000"/><path d="M140 33L161 42" stroke="#000" stroke-width="4" stroke-linecap="round"/><path d="M188 58L150 64" stroke="#12301a" stroke-width="2.5"/><path d="M186 60L196 58M196 58l4-4M196 58l4 4" stroke="#e5252a" stroke-width="2" fill="none"/>`,200,100)};
const ara=f=>{const o=f?7:-7,L=[[64,40,30,14+o,10,40],[62,50,22,38-o,2,68],[62,62,20,68+o,6,100],[66,72,30,92-o,22,108]];
 const legs=L.map(l=>`<path d="M${l[0]} ${l[1]}L${l[2]} ${l[3]}L${l[4]} ${l[5]}M${170-l[0]} ${l[1]}L${170-l[2]} ${l[3]}L${170-l[4]} ${l[5]}"/>`).join('');
 return IM(`<g stroke="#130a1c" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" fill="none">${legs}</g><ellipse cx="85" cy="70" rx="38" ry="32" fill="#3b2252" stroke="#130a1c" stroke-width="4"/><path d="M78 58H92L85 70L92 82H78L85 70Z" fill="#d11"/><ellipse cx="85" cy="38" rx="24" ry="20" fill="#54307a" stroke="#130a1c" stroke-width="4"/><circle cx="74" cy="36" r="7" fill="#ff3b3b" stroke="#130a1c" stroke-width="2"/><circle cx="96" cy="36" r="7" fill="#ff3b3b" stroke="#130a1c" stroke-width="2"/><circle cx="75" cy="37" r="2.6" fill="#000"/><circle cx="95" cy="37" r="2.6" fill="#000"/><circle cx="80" cy="24" r="3" fill="#ff3b3b"/><circle cx="90" cy="24" r="3" fill="#ff3b3b"/><path d="M64 24L82 32M106 24L88 32" stroke="#000" stroke-width="4" stroke-linecap="round"/><path d="M76 52L72 66L81 56ZM94 52L98 66L89 56Z" fill="#fff" stroke="#130a1c" stroke-width="2" stroke-linejoin="round"/>`,170,110)};
const S={antW0:ant(0,0),antW1:ant(1,0),antA0:ant(0,1),antA1:ant(1,1),fly_0:fly(30),fly_1:fly(5),bee1_0:bee('#f6c617',30),bee1_1:bee('#f6c617',5),bee3_0:bee('#ff7a1a',30,'#ffe45c'),bee3_1:bee('#ff7a1a',5,'#ffe45c'),bet0:bt(0),bet1:bt(1),sar0:sar(0),sar1:sar(1),qb0:qb(0),qb1:qb(1),igu0:igu(0),igu1:igu(1),ara0:ara(0),ara1:ara(1)};
// fondo
const bg=document.createElement('canvas');bg.width=W;bg.height=H;(()=>{const g=bg.getContext('2d');
let gr=g.createLinearGradient(0,0,0,H);gr.addColorStop(0,'#6ec6ff');gr.addColorStop(1,'#cdeeff');g.fillStyle=gr;g.fillRect(0,0,W,H);
g.fillStyle='#ffe066';g.beginPath();g.arc(430,10,62,0,7);g.fill();
const cl=(x,y,s)=>{g.fillStyle='#fff';[[0,0,30],[28,-8,26],[56,0,30],[28,8,28]].forEach(([a,b,r])=>{g.beginPath();g.arc(x+a*s,y+b*s,r*s,0,7);g.fill()})};cl(60,80,1);cl(640,100,1.1);cl(230,40,.7);
g.fillStyle='#7ccf5a';g.beginPath();g.ellipse(730,310,170,70,0,0,7);g.fill();g.fillStyle='#5cb844';g.beginPath();g.ellipse(90,320,190,60,0,0,7);g.fill();
g.fillStyle='#6fcf4a';g.fillRect(0,300,W,H-300);
for(let r=0;r<6;r++){const a=r/6,b=(r+1)/6;const L=t=>120-150*t,R=t=>700+130*t;for(let c=0;c<10;c++){g.fillStyle=(r+c)%2?'#fff':'#e8505b';const x=(t,i)=>L(t)+(R(t)-L(t))*i/10;g.beginPath();g.moveTo(x(a,c),310+130*a);g.lineTo(x(a,c+1),310+130*a);g.lineTo(x(b,c+1),310+130*b);g.lineTo(x(b,c),310+130*b);g.fill()}}
g.fillStyle='#e0262c';g.beginPath();g.arc(60,275,40,0,7);g.fill();g.fillStyle='#2e8b2e';g.beginPath();g.ellipse(68,232,16,8,-.6,0,7);g.fill();
g.fillStyle='#5bbf3f';g.fillRect(215,235,50,70);g.fillStyle='#fff';g.fillRect(223,260,34,28);g.fillStyle='#e0262c';g.beginPath();g.arc(240,274,8,0,7);g.fill();g.fillStyle='#fff';g.fillRect(240,215,5,22);
g.fillStyle='#4aa83a';g.fillRect(0,455,W,30);g.fillStyle='#5a3a22';g.fillRect(0,478,W,22);
})();
const MU={n:new Audio(AUD.bg),b:new Audio(AUD.boss)};MU.n.loop=MU.b.loop=true;
const SF={shot:new Audio(AUD.shot),boom:new Audio(AUD.boom)};
let muted=false,track='n',musicOn=false,st='title';
const act=()=>MU[track];
const vol=()=>{MU.n.volume=MU.b.volume=muted?0:.7};vol();
const sfx=(k,v)=>{if(muted)return;try{const n=SF[k].cloneNode();n.volume=v;n.play().catch(()=>{})}catch(e){}};
function setTrack(t){if(t==track)return;const was=track;track=t;if(!musicOn||st!='play')return;MU[was].pause();MU[t].currentTime=0;MU[t].play().catch(()=>{})}
function startMusic(){musicOn=true;MU.n.pause();MU.b.pause();vol();const m=act();m.currentTime=0;m.play().catch(()=>{})}
function syncMusic(){if(!musicOn)return;const a=act(),o=a===MU.n?MU.b:MU.n;if(!o.paused)o.pause();if(st!='play'&&!a.paused)a.pause()}
const nudge=()=>{if(musicOn&&st=='play'&&act().paused)act().play().catch(()=>{})};
const rand=(a,b)=>a+Math.random()*(b-a),d2=(a,b,c,d)=>(a-c)**2+(b-d)**2;
let hi=0;try{hi=+localStorage.getItem('cagala_hi')||0}catch(e){}
let score=0,lives=3,world=1,wave=1,isBoss=false,combo=0,comboT=0,nextLife=20000,waveHit=false,mod='normal',slowT=0,meter=0,wTrans=0,shake=0,shakeM=0,flash=0,flashC='#f00',wormT=3,T=0,goT=0,sh=0,maxW=1;
let pl,bul=[],en=[],eb=[],pu=[],parts=[],pops=[],worms=[],ex=[];
const keys={left:0,right:0,fire:0};
const MAXL=3,WPW=3;
const BS=[{n:'¡EL BANCO DE SARDINAS!',k:'sar',w:170,h:95,sp:110},{n:'¡EL ESCARABAJO PELOTERO!',k:'bet',w:170,h:115,sp:90},{n:'¡LA ABEJA REINA!',k:'qb',w:150,h:120,sp:130},{n:'¡LA ARAÑA!',k:'ara',w:170,h:110,sp:120},{n:'¡LA IGUANA MONUMENTAL!',k:'igu',w:190,h:95,sp:150}];
const PUI={triple:['3️⃣','#3b7bd6','TRIPLE'],spicy:['🌶️','#c8281f','PICANTE'],shield:['🛡️','#4f9a2a','ESCUDO'],laser:['⚡','#2a8fd6','LÁSER'],slow:['🐌','#8a7a60','LENTOS'],magnet:['🧲','#c0392b','IMÁN'],freeze:['❄️','#3aa7d9','CONGELADO'],nuke:['☢️','#b8860b','¡NUKE!'],heart:['❤️','#c2185b','+1 VIDA']};
const df=()=>Math.min(2.5,1+(world-1)*.15);/* multiplicador de dificultad: sube con cada jefe vencido (mundo) */
function pop(x,y,t,c='#fff8e0',sz=18){pops.push({x,y,t,c,sz,l:1.2})}
function shk(m,t){shake=t;shakeM=m}
function burst(x,y,c,n,s=160){for(let i=0;i<n;i++){const a=Math.random()*6.28,v=rand(.3,1)*s;parts.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-40,l:rand(.4,.8),c})}}
function comboMul(n){return n>=10?4:n>=6?3:n>=3?2:1}
function award(b,x,y){combo++;comboT=1.8;const m=comboMul(combo),p=Math.round(b*m);score+=p;pop(x,y-10,'+'+p+(m>1?' x'+m:''),m>1?'#5da8ff':'#fff8e0');chkLife()}
function chkLife(){while(score>=nextLife){if(lives<MAXL){lives++;pop(pl?pl.x:W/2,pl?pl.y-40:80,'¡1UP!','#f4c430',24);shk(6,.3)}nextLife+=20000}}
function pickPU(){const t=[['triple',22],['spicy',22],['shield',12],['laser',10],['slow',10],['magnet',8],['freeze',8],['nuke',5],['heart',lives<=1?186:lives==2?11:0]];let r=Math.random()*t.reduce((a,x)=>a+x[1],0);for(const[k,w]of t){if(r<w)return k;r-=w}return'triple'}
function reset(){score=0;lives=3;world=1;wave=1;meter=0;nextLife=20000;combo=0;comboT=0;slowT=0;goT=0;
 pl={x:W/2,y:426,dir:1,speed:300,cd:0,triple:0,spicy:0,inv:0,dead:false,shield:0,laser:0,magnet:0,web:0,frz:0,leg:0};
 bul=[];en=[];eb=[];pu=[];parts=[];pops=[];worms=[];ex=[];build();st='play'}
function pickMod(){if(world<=1||Math.random()>=Math.min(.6,.12+world*.05))return'normal';return['veloz','doble','blindado'][Math.random()*3|0]}
function build(){en=[];eb=[];bul=[];pu=[];worms=[];wTrans=0;wormT=rand(3,5);waveHit=false;isBoss=wave>WPW;
 if(isBoss){mod='normal';slowT=0;spawnBoss();setTrack('b')}
 else{setTrack('n');mod=pickMod();spawnForm();if(mod!='normal')pop(W/2,130,{veloz:'¡OLEADA VELOZ!',doble:'¡DISPARO DOBLE!',blindado:'¡OLEADA BLINDADA!'}[mod],'#ffd23f',26);pop(W/2,200,'MUNDO '+world+' · OLEADA '+wave,'#fff8e0',22)}}
function spawnForm(){const rows=world<2?2:world<3?3:4,cols=Math.min(7+world,10),sx=Math.min(64,(W-120)/cols),x0=W/2-(cols-1)*sx/2,ty=[[0,1],[0,1,2],[0,0,1,2]][rows-2];
 for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){const t=ty[r];en.push({kind:'fly',t,hp:(t==2?2:1)+(mod=='blindado'?1:0)+(world>=4?1:0),x:c%2?W+40:-40,y:-60-r*20,fx:x0+c*sx,fy:78+r*44,entered:false,ed:(r*cols+c)*.06,diving:false,dT:0,r:18,wp:rand(0,10),cd:rand(2,4.5)/df(),frz:0})}}
function spawnBoss(){const s=BS[(world-1)%BS.length],hp=Math.round((40+(world-1)*25)*(1+(world-1)*.05));
 en.push({kind:'boss',s,x:W/2,y:-s.h,w:s.w,h:s.h,hp,m:hp,d:1,ft:1.4,entering:true,fl:0,frz:0,base:62+s.h/2});pop(W/2,H/2-60,s.n,'#f4c430',32)}
function shoot(e,off,c,v=220*(1+(df()-1)*.5)){/* disparos enemigos más rápidos con la dificultad */const dx=pl.x-e.x,dy=pl.y+22-e.y,a=Math.atan2(dy,dx)+(off||0);eb.push({x:e.x,y:e.y+10,vx:Math.cos(a)*v,vy:Math.sin(a)*v,r:7,c:c||'#555',frz:0})}
function bshoot(b){const k=b.s.k,g=Math.min(1.8,1+(world-1)*.08),cx=b.x,cy=b.y+b.h*.35,add=(vx,vy,c,x)=>eb.push({x:cx,y:cy,vx:vx*g,vy:vy*g,r:8,c,web:x=='w',tongue:x=='t',frz:0});
 if(k=='sar')[-45,0,45].forEach(v=>add(v,200,'#5ab8ff'));
 else if(k=='bet')[-60,0,60].forEach(v=>add(v,190,'#7a4a1a'));
 else if(k=='qb')[-110,-55,0,55,110].forEach(v=>add(v,230,'#f6c617'));
 else if(k=='ara')[-90,-30,30,90].forEach(v=>add(v,210,'#e8eef5','w'));
 else{const dx=pl.x-cx,dy=pl.y-cy,m=Math.hypot(dx,dy)||1;[-.25,0,.25].forEach(a=>{const c=Math.cos(a),s=Math.sin(a);add((dx*c-dy*s)/m*240,(dx*s+dy*c)/m*240,'#8bc34a','t')})}}
function hurt(){if(pl.inv>0||pl.dead)return;
 if(pl.shield>0){pl.shield--;pl.inv=.8;pop(pl.x,pl.y-30,'¡ESCUDO ROTO!','#7ac142');burst(pl.x,pl.y+20,'#7ac142',16,180);shk(4,.2);return}
 lives--;waveHit=true;combo=0;comboT=0;pl.inv=lives<=1?2.2:1.6;shk(8,.35);flash=.35;flashC='#e5252a';burst(pl.x,pl.y+20,'#d8431f',20,220);
 if(lives<=0){pl.dead=true;goT=.9}}
function fire(){sh=.2;sfx('shot',.4);const sp=pl.spicy>0,dm=sp?2:1,pr=pl.laser>0,x=pl.x+20*pl.dir,y=pl.y+3;/* la caca sale por la boca, según hacia dónde mira */
 const mk=(vx,vy)=>bul.push({x,y,vx,vy,dmg:dm,sp,pierce:pr,hs:pr?new Set():null,r:10,mega:false});
 if(pl.triple>0){mk(-40,-520);mk(0,-520);mk(40,-520)}else mk(0,-560)}
function ult(){if(st!='play'||pl.dead||meter<100)return;meter=0;shk(10,.4);sh=.3;pop(pl.x,pl.y-40,'¡MIERDOTA GIGANTE!','#f4c430',24);bul.push({x:pl.x+20*pl.dir,y:pl.y-10,vx:0,vy:-320,dmg:20,pierce:true,hs:new Set(),mega:true,r:48,t:0});burst(pl.x+20*pl.dir,pl.y,'#8b5a2b',40,320)}
const canFire=()=>{if(isBoss){const b=en.find(e=>e.kind=='boss');return b?!b.entering:true}return en.every(e=>e.entered)};
function applyPU(t){const I=PUI[t];pop(pl.x,pl.y-40,I[2],I[1],20);
 if(t=='triple')pl.triple=9;else if(t=='spicy')pl.spicy=8;else if(t=='shield')pl.shield=Math.min(2,pl.shield+1);else if(t=='laser')pl.laser=8;else if(t=='slow')slowT=40;else if(t=='magnet')pl.magnet=10;
 else if(t=='freeze'){pl.frz=6;flash=.5;flashC='#7ad0ff';for(const e of en)e.frz=6;for(const w of worms)w.frz=6;for(const b of eb)b.frz=6;shk(4,.3)}
 else if(t=='nuke'){for(const e of en){if(e.kind=='fly'&&e.hp>0)e.hp=0;else if(e.kind=='boss'){e.hp=Math.max(0,e.hp-15);e.fl=.2;pop(e.x,e.y-40,'-15','#ffe08a')}}for(const w of worms){if(w.hp>0)killWorm(w,[0,5,10,15])}/* el nuke también revienta a los gusanos */eb=[];shk(20,.8);flash=.8;flashC='#ff9a3a';burst(pl.x,pl.y,'#ff6b5a',50,400)}
 else if(t=='heart')lives=Math.min(MAXL,lives+1)}
function onKill(e){sfx('boom',.6);const b=e.kind=='boss';ex.push({x:e.x,y:e.y,t:0});burst(e.x,e.y,b?'#6b4423':'#f6c617',b?50:12,b?260:160);
 if(b){score+=500+100*(world-1);pop(e.x,e.y-10,'+'+(500+100*(world-1)),'#fff8e0');pop(e.x,e.y-50,'¡DERROTADO!','#f4c430',28);shk(14,.6);ex.push({x:e.x-40,y:e.y+10,t:0},{x:e.x+40,y:e.y-10,t:0});eb=[];chkLife()}
 else{meter=Math.min(100,meter+6);award([15,25,35][e.t],e.x,e.y);if(Math.random()<(lives<=1?.16:.11))pu.push({x:e.x,y:e.y,vy:90,type:pickPU()})}}
function updFly(e,dt,edt,dv,ready){
 if(e.frz>0){e.frz-=dt;return}
 e.wp+=dt*18;
 if(!e.entered){e.ed-=edt;if(e.ed<=0){const dx=e.fx-e.x,dy=e.fy-e.y,d=Math.hypot(dx,dy);if(d<6){e.x=e.fx;e.y=e.fy;e.entered=true}else{e.x+=dx/d*260*edt;e.y+=dy/d*260*edt}}return}
 if(e.diving){e.dT+=edt/e.dd;if(e.dT>=1){e.diving=false;e.x=e.fx;e.y=e.fy}else{const t=e.dT,u=1-t,p3x=e.fx,p3y=e.fy-40;
  e.x=u*u*u*e.sx+3*u*u*t*e.c1x+3*u*t*t*e.c2x+t*t*t*p3x;e.y=u*u*u*e.sy+3*u*u*t*e.c1y+3*u*t*t*e.c2y+t*t*t*p3y;
  if(!e.shot&&t>.42){e.shot=true;const c=['#555','#f6c617','#ff7a1a'][e.t];shoot(e,0,c);if(mod=='doble')shoot(e,.28,c)}}}
 else{e.x=e.fx+Math.sin(T+e.fx*.05)*10;e.y=e.fy;e.cd-=edt;
  if(ready&&dv<Math.min(4,2+((world-1)>>1))/* más enemigos en picada por nivel */&&Math.random()<.15*df()*dt){e.diving=true;e.dT=0;e.shot=false;e.dd=rand(2.2,3)/(mod=='veloz'?1.5:1);e.sx=e.x;e.sy=e.y;e.c1x=e.x+rand(-90,90);e.c1y=H*.35;e.c2x=pl.x+rand(-60,60);e.c2y=H*.82}}}
function updBoss(b,dt,edt){
 if(b.frz>0){b.frz-=dt;return}
 b.fl-=dt;const k=b.s.k;
 if(b.entering){b.y+=110*dt;if(b.y>=b.base){b.y=b.base;b.entering=false}return}
 b.x+=b.d*b.s.sp*df()*edt;const lo=b.w/2+10,hi2=W-b.w/2-10;if(b.x<lo||b.x>hi2){b.d*=-1;b.x=Math.max(lo,Math.min(hi2,b.x))}
 b.y=b.base+(k=='sar'?Math.sin(T*2.2)*22:k=='qb'?Math.sin(T*3)*24:k=='ara'?Math.sin(T*4)*12:0);
 b.ft-=edt;if(b.ft<=0){b.ft=rand(1.1,1.6)/df();bshoot(b)}}
function updEn(dt){const edt=slowT>0?dt*.35:dt;let dv=0;for(const e of en)if(e.diving)dv++;const ready=en.every(e=>e.kind!='fly'||e.entered);
 for(const e of en)e.kind=='fly'?updFly(e,dt,edt,dv,ready):updBoss(e,dt,edt);
 for(const e of en)if(e.hp<=0&&!e.dead){e.dead=1;onKill(e)}en=en.filter(e=>!e.dead)}
function updWorms(dt){if(!isBoss){wormT-=dt;if(wormT<=0){const mk=d=>worms.push({x:d>0?-20:W+20,y:250+rand(0,50),d,hp:5+((world-1)>>1),fl:0,cd:1});if(Math.random()<.35){mk(1);mk(-1)}else mk(Math.random()<.5?1:-1);wormT=rand(6,9)/Math.min(1.6,df())}}
 const edt=slowT>0?dt*.35:dt;
 for(const w of worms){const fr=w.frz>0;if(fr){w.frz-=dt;continue}w.x+=w.d*85*df()*edt;w.fl-=dt;/* CAMBIO: los gusanos ya no disparan; solo se arrastran y dañan si los tocas */
  if((w.d>0&&w.x>W+260)||(w.d<0&&w.x<-260))w.hp=-99}
 worms=worms.filter(w=>w.hp>0)}
const wseg=(w,i)=>({x:w.x-w.d*i*13,y:w.y+Math.sin(T*5-i*.55)*14});
// Mata a un gusano: sonido, puntos, medidor y explosiones en los segmentos indicados (segs)
function killWorm(w,segs){w.hp=0;sfx('boom',.6);meter=Math.min(100,meter+10);const p=wseg(w,segs[0]);award(100,p.x,p.y);
 for(const i of segs){const q=wseg(w,i);ex.push({x:q.x,y:q.y,t:0});burst(q.x,q.y,'#4a2e17',30,260)}shk(6,.3)}
function updBul(dt){
 for(const b of bul){b.x+=b.vx*dt;b.y+=b.vy*dt;if(b.mega){b.t-=dt;if(b.t<=0){b.t=.03;burst(b.x,b.y+30,'#6b4423',3,60)}}}
 bul=bul.filter(b=>b.y>-120&&b.x>-30&&b.x<W+30);
 for(const b of eb){const k=b.frz>0?(b.frz-=dt,.05):1;b.x+=b.vx*dt*k;b.y+=b.vy*dt*k}
 eb=eb.filter(b=>b.y<H+30&&b.y>-30&&b.x>-30&&b.x<W+30);
 for(const b of bul){const ex2=b.mega?30:0;
  for(const e of en){if(e.hp<=0||(b.hit&&!b.pierce))continue;if(b.pierce&&b.hs.has(e))continue;
   const h=e.kind=='boss'?Math.abs(b.x-e.x)<e.w*.43+ex2&&Math.abs(b.y-e.y)<e.h*.43+ex2:d2(b.x,b.y,e.x,e.y)<(e.r+7+ex2)**2;
   if(h){e.hp-=b.dmg;burst(b.x,b.y,'#5e3a1a',6,120);if(e.kind=='boss'){e.fl=.08;pop(e.x+rand(-30,30),e.y-e.h*.45,'-'+b.dmg,'#ffe08a')}if(b.pierce)b.hs.add(e);else b.hit=true}}
  for(const w of worms){if(w.hp<=0||(b.hit&&!b.pierce)||(b.pierce&&b.hs.has(w)))continue;
   for(let i=0;i<16;i++){const p=wseg(w,i);if(d2(b.x,b.y,p.x,p.y)<(15+7+ex2)**2){if(b.pierce)b.hs.add(w);else b.hit=true;w.hp-=b.dmg;w.fl=.08;burst(p.x,p.y,'#6b4423',8,140);
    if(w.hp<=0){killWorm(w,[i])}else pop(p.x,p.y-10,'-'+b.dmg,'#ffe08a',14);break}}}}
 bul=bul.filter(b=>!b.hit);
 if(pl.inv<=0&&!pl.dead){
  for(const b of eb){if(d2(b.x,b.y,pl.x,pl.y+22)<30*30){b.hit=true;if(b.web)pl.web=2.5;if(b.tongue)pl.web=Math.max(pl.web,1.5);hurt();break}}
  eb=eb.filter(b=>!b.hit);
  for(const e of en){if(e.kind=='fly'&&e.diving&&d2(e.x,e.y,pl.x,pl.y+22)<30*30){e.hp=0;hurt()}
   if(e.kind=='boss'&&!e.entering&&Math.abs(e.x-pl.x)<e.w*.4&&Math.abs(e.y-(pl.y+22))<e.h*.4)hurt()}
  for(const w of worms){if(w.hp<=0)continue;for(let i=0;i<16;i++){const p=wseg(w,i);if(d2(p.x,p.y,pl.x,pl.y+22)<26*26){hurt();break}}}}}
function updPU(dt){for(const p of pu){if(pl.magnet>0&&d2(p.x,p.y,pl.x,pl.y+22)<160*160){const dx=pl.x-p.x,dy=pl.y+22-p.y,d=Math.hypot(dx,dy)||1;p.x+=dx/d*260*dt;p.y+=dy/d*260*dt}else p.y+=p.vy*dt}
 pu=pu.filter(p=>{if(p.y>H+20)return false;if(!pl.dead&&d2(p.x,p.y,pl.x,pl.y+22)<34*34){applyPU(p.type);burst(p.x,p.y,'#f4c430',16,150);return false}return true})}
function waveClear(dt){if(comboT>0){comboT-=dt;if(comboT<=0)combo=0}
 if(!en.length&&!pl.dead){wTrans+=dt;if(wTrans>1){
  if(isBoss){pop(W/2,H/2-40,'¡MUNDO '+world+' SUPERADO!','#f4c430',32);world++;wave=1;maxW=Math.max(maxW,world);build();pop(W/2,262,'¡DIFICULTAD AUMENTADA! NIVEL '+world,'#ff6b6b',24);/* aviso de nivel */return}
  if(!waveHit){const b=200*world;score+=b;pop(W/2,90,'¡OLEADA PERFECTA! +'+b,'#7ac142',22);chkLife()}wave++;build()}}}
function updPl(dt){if(pl.dead)return;const mv=keys.right-keys.left,sp=pl.speed*(pl.web>0?.45:1);if(mv)pl.dir=mv>0?1:-1;/* 1 = derecha, -1 = izquierda (si no se mueve, conserva la última) */pl.x=Math.max(30,Math.min(W-30,pl.x+mv*sp*dt));pl.leg+=dt*(mv?14:0);
 for(const k of['triple','spicy','inv','laser','magnet','web','frz'])if(pl[k]>0)pl[k]-=dt;
 pl.cd-=dt;if(keys.fire&&canFire()&&pl.cd<=0){pl.cd=.28*(pl.spicy>0?.55:1);fire()}}
function endGame(){st='over';if(score>hi){hi=score;try{localStorage.setItem('cagala_hi',String(hi))}catch(e){}}}
function upd(dt){if(st=='paused')return;T+=dt;sh-=dt;flash-=dt;shake-=dt;
 for(const p of parts){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=400*dt;p.l-=dt}parts=parts.filter(p=>p.l>0);
 for(const p of pops){p.y-=40*dt;p.l-=dt}pops=pops.filter(p=>p.l>0);
 ex.forEach(e=>e.t+=dt);ex=ex.filter(e=>e.t<.5);
 if(st!='play')return;
 if(slowT>0)slowT-=dt;
 updPl(dt);updEn(dt);updWorms(dt);updBul(dt);updPU(dt);waveClear(dt);
 if(pl.dead){goT-=dt;if(goT<=0)endGame()}}
function tx(s,x,y,al='left',sz=26,fill='#fff',lw=5){ctx.font=`900 ${sz}px "Arial Black",Impact,sans-serif`;ctx.textAlign=al;ctx.lineWidth=lw;ctx.strokeStyle='#111';ctx.lineJoin='round';ctx.strokeText(s,x,y);ctx.fillStyle=fill;ctx.fillText(s,x,y)}
function em(s,x,y,sz,g){ctx.save();ctx.globalAlpha=1;/* la caca y los iconos SIEMPRE 100% opacos */ctx.font=sz+'px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';if(g){ctx.shadowColor=g;ctx.shadowBlur=16}ctx.fillText(s,x,y);ctx.restore()}
function draw(){
 ctx.setTransform(RES,0,0,RES,0,0); // dibujamos en coordenadas 800x500 aunque el canvas sea más grande
 ctx.save();if(shake>0)ctx.translate(rand(-shakeM,shakeM),rand(-shakeM,shakeM));
 ctx.drawImage(bg,0,0);
 worms.forEach(w=>{for(let i=15;i>=0;i--){const p=wseg(w,i),r=i?9:11;ctx.strokeStyle='#2e1a0a';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(p.x,p.y+r-2);ctx.lineTo(p.x+Math.sin(T*12+i)*3,p.y+r+6);ctx.stroke();
  ctx.fillStyle=w.fl>0?'#fff':w.frz>0?'#9fd8ff':(i%2?'#8a5a2b':'#6b4220');ctx.beginPath();ctx.arc(p.x,p.y,r,0,7);ctx.fill();ctx.stroke();
  if(!i){ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(p.x+w.d*4,p.y-3,3.5,0,7);ctx.fill();ctx.fillStyle='#d00';ctx.beginPath();ctx.arc(p.x+w.d*5,p.y-3,1.6,0,7);ctx.fill()}}});
 en.forEach(e=>{ctx.save();
  if(e.kind=='fly'){const f=(T*8+e.fx*.02|0)%2;ctx.drawImage(S[['fly_','bee1_','bee3_'][e.t]+f],e.x-23,e.y-20+Math.sin(T*6+e.fx*.05)*3,46,40)}
  else{if(e.fl>0)ctx.filter='brightness(2)';const f=(T*(e.s.k=='qb'?10:6)|0)%2;if(e.d<0){ctx.translate(2*e.x,0);ctx.scale(-1,1)}ctx.drawImage(S[e.s.k+f],e.x-e.w/2,e.y-e.h/2,e.w,e.h)}
  ctx.restore();
  if(e.frz>0){ctx.fillStyle='rgba(122,208,255,.45)';ctx.beginPath();ctx.arc(e.x,e.y,e.kind=='boss'?e.w*.45:20,0,7);ctx.fill()} // hielo ligero: ctx.filter trababa el juego
  if(e.kind=='boss'&&!e.entering){ctx.fillStyle='#000a';ctx.fillRect(e.x-e.w/2,e.y-e.h/2-14,e.w,8);ctx.fillStyle='#e5252a';ctx.fillRect(e.x-e.w/2,e.y-e.h/2-14,e.w*Math.max(0,e.hp)/e.m,8)}});
 eb.forEach(b=>{ctx.fillStyle=b.c;ctx.strokeStyle='#000a';ctx.lineWidth=2;ctx.beginPath();ctx.arc(b.x,b.y,b.r,0,7);ctx.fill();ctx.stroke();ctx.fillStyle='#fff6';ctx.beginPath();ctx.arc(b.x-2,b.y-2,2.5,0,7);ctx.fill()});
 pu.forEach(p=>{const I=PUI[p.type];ctx.fillStyle=I[1];ctx.strokeStyle='#2e1a0a';ctx.lineWidth=3;ctx.beginPath();ctx.roundRect(p.x-18,p.y-18,36,36,7);ctx.fill();ctx.stroke();em(I[0],p.x,p.y+1,22)});
 bul.forEach(b=>em('💩',b.x,b.y,b.mega?110:28,b.mega?'#ffd23f':b.pierce?'#5ad0ff':b.sp?'#ff3b1a':0));
 ex.forEach(e=>{const k=e.t/.5,r=10+k*38;ctx.globalAlpha=1-k*.8;ctx.fillStyle='#ff7a1a';ctx.beginPath();for(let i=0;i<16;i++){const a=i*Math.PI/8,rr=i%2?r*.6:r;ctx.lineTo(e.x+Math.cos(a)*rr,e.y+Math.sin(a)*rr)}ctx.fill();ctx.fillStyle='#ffe066';ctx.beginPath();ctx.arc(e.x,e.y,r*.45,0,7);ctx.fill();ctx.globalAlpha=1});
 if(pl&&!pl.dead&&!(pl.inv>0&&(pl.inv*10|0)%2)){const f=(T*10|0)%2*(keys.left^keys.right);ctx.save();if(pl.dir<0){ctx.translate(2*pl.x,0);ctx.scale(-1,1)}/* espejo horizontal al mirar a la izquierda */ctx.drawImage(sh>0?S['antA'+f]:S['antW'+f],pl.x-36,pl.y-14,72,63);ctx.restore();
  for(let i=0;i<pl.shield;i++){ctx.strokeStyle='#7ac142';ctx.lineWidth=3;ctx.fillStyle='#7ac14230';ctx.beginPath();ctx.arc(pl.x,pl.y+20,36+i*6,0,7);ctx.fill();ctx.stroke()}
  if(pl.web>0)em('🕸️',pl.x,pl.y-26,24)}
 parts.forEach(p=>{const s=Math.max(1,Math.min(5,p.l*8));/* se encogen, ya NO bajan su opacidad */ctx.fillStyle=p.c;ctx.fillRect(p.x,p.y,s,s)});ctx.globalAlpha=1;
 pops.forEach(p=>{ctx.globalAlpha=Math.min(1,p.l*1.5);tx(p.t,p.x,p.y,'center',p.sz,p.c,4);ctx.globalAlpha=1});
 ctx.restore();
 if(pl&&pl.frz>0){ctx.fillStyle='rgba(120,200,255,.14)';ctx.fillRect(0,0,W,H)}
 if(flash>0){ctx.globalAlpha=Math.min(.6,flash);ctx.fillStyle=flashC;ctx.fillRect(0,0,W,H);ctx.globalAlpha=1}
 if(st!='title'){
  tx('SCORE: '+String(score).padStart(6,'0'),12,30,'left',24);tx('MUNDO '+world+'-'+(isBoss?'JEFE':wave),W-12,30,'right',24);tx('DIFICULTAD '+world,W-12,50,'right',13,'#ff9a8a',3);
  ctx.font='24px sans-serif';ctx.textAlign='left';for(let i=0;i<MAXL;i++){ctx.fillStyle=i<lives?'#e5252a':'#444';ctx.fillText('♥',12+i*26,60)}
  if(mod!='normal'&&!isBoss)tx({veloz:'VELOZ',doble:'DISPARO DOBLE',blindado:'BLINDADA'}[mod],W-12,68,'right',14,'#ffd23f',3);
  if(comboMul(combo)>1)tx('COMBO x'+comboMul(combo),W/2,30,'center',20,'#5da8ff',4);
  const rdy=meter>=100;ctx.save();ctx.translate(W-58,H-64);const sc=rdy?1+Math.sin(T*10)*.12:1;ctx.scale(sc,sc);em('💩',0,0,54,rdy?'#ffd23f':0);ctx.restore();
  ctx.fillStyle='#000a';ctx.fillRect(W-130,H-26,110,14);ctx.fillStyle=rdy?'#9be564':'#f5a623';ctx.fillRect(W-130,H-26,110*meter/100,14);ctx.strokeStyle='#fff';ctx.lineWidth=2;ctx.strokeRect(W-130,H-26,110,14);
  tx('PODER CAGADA',W-20,H-32,'right',14,'#fff',3);if(rdy)tx((isTouch?'¡LISTO! TOCA EL BOTÓN':'¡LISTO! PULSA E'),W-100,H-100,'right',16,'#9be564',4);
  let ix=14;const ic=(e,v)=>{em(e,ix+10,H-26,20);tx(v,ix+24,H-20,'left',13,'#fff',3);ix+=62};
  if(pl){if(pl.shield>0)ic('🛡️','x'+pl.shield);if(pl.triple>0)ic('3️⃣',Math.ceil(pl.triple)+'s');if(pl.spicy>0)ic('🌶️',Math.ceil(pl.spicy)+'s');if(pl.laser>0)ic('⚡',Math.ceil(pl.laser)+'s');if(pl.magnet>0)ic('🧲',Math.ceil(pl.magnet)+'s');if(pl.frz>0)ic('❄️',Math.ceil(pl.frz)+'s');if(slowT>0)ic('🐌',Math.ceil(slowT)+'s')}}
 if(st!='play'){ctx.fillStyle='#000b';ctx.fillRect(0,0,W,H);
  if(st=='title'){tx('CÁGALA',W/2,78,'center',60,'#ffd23f');tx('Una hormiga, mucha caca y 5 jefes. 3 oleadas por mundo.',W/2,108,'center',14,'#fff',3);
   const L=[['3️⃣','Triple','3 disparos'],['🌶️','Picante','doble daño y rápido'],['🛡️','Escudo','absorbe un golpe'],['⚡','Láser','atraviesa enemigos'],['🐌','Lento','enemigos más lentos'],['🧲','Imán','atrae power-ups'],['❄️','Congelar','congela todo'],['☢️','Nuke','destruye todo'],['❤️','Vida','+1 vida']];
   L.forEach((a,i)=>{const x=60+(i%3)*250,y=150+(i/3|0)*46;em(a[0],x,y,26);tx(a[1],x+22,y-2,'left',15,'#ffd23f',3);tx(a[2],x+22,y+14,'left',11,'#fff',2)});
   tx('💥 Poder Cagada lleno: E o botón 💥 = MIERDOTA GIGANTE',W/2,316,'center',15,'#9be564',3);
   tx(isTouch?'Botones: ◀ ▶ mover · 💩 disparar · 💥 súper caca':'← → mover · ESPACIO disparar · E súper caca · P pausa · M sonido · F pantalla completa',W/2,350,'center',14,'#fff',3);
   if(hi>0)tx('🏆 MÁXIMA: '+String(hi).padStart(6,'0'),W/2,392,'center',18,'#ffd23f',3);
   tx('Toca o pulsa Enter para empezar',W/2,440,'center',24,'#9be564')}
  else if(st=='paused'){tx('PAUSA',W/2,230,'center',56,'#ffd23f');tx('P o toca ⏸ para seguir',W/2,280,'center',18,'#9be564',4)}
  else{tx('GAME OVER',W/2,180,'center',54,'#ff6b6b');tx('Puntos: '+score+' · Mundo '+world+'-'+(isBoss?'JEFE':wave),W/2,230,'center',22);tx(score>=hi&&score>0?'🏆 ¡NUEVA MÁXIMA!':'Máxima: '+hi,W/2,270,'center',20,'#ffd23f',4);tx('Toca o pulsa Enter para reintentar',W/2,340,'center',22,'#9be564')}}
}
let last=0;function loop(n){const dt=Math.min(.033,(n-last)/1000||0);last=n;if(st=='play'||st=='paused')upd(dt);else{T+=dt;sh-=dt;flash-=dt}draw();syncMusic();requestAnimationFrame(loop)}
requestAnimationFrame(loop);
let wantFS=false;
// En táctil el navegador solo permite pantalla completa al SOLTAR el dedo
['pointerup','touchend','click'].forEach(ev=>addEventListener(ev,()=>{if(wantFS)requestFS()},true));
// Al lograr pantalla completa dejamos de pedirla (así el jugador puede salir si quiere)
['fullscreenchange','webkitfullscreenchange'].forEach(ev=>document.addEventListener(ev,()=>{wantFS=false}));
const go=()=>{if(st=='title'||st=='over'){wantFS=true;requestFS();reset();startMusic()}else nudge()};
const pause=()=>{if(st=='play')st='paused';else if(st=='paused'){st='play';nudge()}
 qs('.btn-pause').textContent=st=='paused'?'▶':'⏸'; // ícono según el estado
};
const mute=()=>{muted=!muted;vol();qs('.btn-mute').textContent=muted?'🔇':'🔊'};
addEventListener('keydown',e=>{const k=e.key,c=e.code;if(k=='ArrowLeft'||c=='KeyA')keys.left=1;if(k=='ArrowRight'||c=='KeyD')keys.right=1;if(k==' '||k=='ArrowUp'||c=='KeyW'){keys.fire=1;go()}if(k=='Enter')go();if((c=='KeyE'||k=='Shift')&&!e.repeat)ult();if((c=='KeyP'||k=='Escape')&&!e.repeat)pause();if(c=='KeyM'&&!e.repeat)mute();if(c=='KeyF'&&!e.repeat)toggleFS();nudge();if([' ','ArrowLeft','ArrowRight','ArrowUp'].includes(k))e.preventDefault()});
addEventListener('keyup',e=>{const k=e.key,c=e.code;if(k=='ArrowLeft'||c=='KeyA')keys.left=0;if(k=='ArrowRight'||c=='KeyD')keys.right=0;if(k==' '||k=='ArrowUp'||c=='KeyW')keys.fire=0});
cv.addEventListener('pointerdown',()=>{if(st=='paused')pause();else go()});
// ===== PANTALLA COMPLETA =====
// Pide fullscreen al navegador (si lo bloquea, el juego igual llena la ventana)
function requestFS(){
  const el=document.documentElement,req=el.requestFullscreen||el.webkitRequestFullscreen;
  if(!req||document.fullscreenElement||document.webkitFullscreenElement)return;
  try{const p=req.call(el);if(p&&p.catch)p.catch(()=>{})}catch(e){}
  // en celular intentamos fijar horizontal (solo funciona dentro de fullscreen)
  if(isTouch&&screen.orientation&&screen.orientation.lock)screen.orientation.lock('landscape').catch(()=>{});
}
// Entra o sale de pantalla completa
function toggleFS(){
  if(document.fullscreenElement||document.webkitFullscreenElement){
    const ex=document.exitFullscreen||document.webkitExitFullscreen;
    if(ex)ex.call(document);
  }else requestFS();
}

// ===== ESCALADO: el escenario llena toda la pantalla manteniendo la proporción 8:5 =====
function resize(){
  const cs=getComputedStyle(wrapEl);
  const padX=parseFloat(cs.paddingLeft)+parseFloat(cs.paddingRight);
  const padY=parseFloat(cs.paddingTop)+parseFloat(cs.paddingBottom);
  // anchos de los paneles táctiles (0 si están ocultos) + los huecos entre elementos
  const sideW=[...document.querySelectorAll('.side-panel')].reduce((n,p)=>n+p.offsetWidth,0);
  const gaps=isTouch?16:0;
  const maxW=window.innerWidth-padX-sideW-gaps;
  const maxH=window.innerHeight-padY;
  const scale=Math.max(.1,Math.min(maxW/W,maxH/H)); // sin tope: crece hasta llenar
  stageEl.style.width=Math.floor(W*scale)+'px';
  stageEl.style.height=Math.floor(H*scale)+'px';
  // resolución interna: más píxeles en pantallas grandes/retina para que se vea nítido (máx. 2x)
  RES=Math.max(1,Math.min(2,Math.round(scale*(window.devicePixelRatio||1)*2)/2));
  cv.width=Math.round(W*RES);cv.height=Math.round(H*RES);
}

// ===== MODO VERTICAL EN CELULAR: pedimos girar y pausamos =====
function checkOrientation(){
  if(!isTouch)return;
  const portrait=window.innerHeight>window.innerWidth;
  rotateEl.classList.toggle('force-show',portrait);
  wrapEl.classList.toggle('force-hide',portrait);
  if(portrait&&st=='play')pause(); // no perder la partida al girar
  resize();
}
addEventListener('resize',()=>{checkOrientation();resize()});
addEventListener('orientationchange',checkOrientation);
document.addEventListener('fullscreenchange',resize);
document.addEventListener('webkitfullscreenchange',resize);
checkOrientation();resize();

// ===== CONTROLES TÁCTILES / RATÓN =====
// Botón que se mantiene mientras lo tocas (pointer events = soporta varios dedos a la vez)
function bindHold(el,onDown,onUp){
  el.addEventListener('pointerdown',e=>{
    e.preventDefault();
    try{el.setPointerCapture(e.pointerId)}catch(_){} // seguimos recibiendo el "soltar" aunque el dedo se deslice
    el.classList.add('touch-active');
    onDown();nudge();
  });
  const up=()=>{el.classList.remove('touch-active');onUp()};
  ['pointerup','pointercancel','lostpointercapture'].forEach(ev=>el.addEventListener(ev,up));
  el.addEventListener('contextmenu',e=>e.preventDefault()); // sin menú al mantener presionado
}
bindHold(qs('.btn-left'),()=>{keys.left=1},()=>{keys.left=0});
bindHold(qs('.btn-right'),()=>{keys.right=1},()=>{keys.right=0});
bindHold(qs('.btn-shoot'),()=>{keys.fire=1;go()},()=>{keys.fire=0}); // también inicia la partida desde el menú

// Poder especial: un toque = un uso
const ultEl=qs('.btn-ult');
ultEl.addEventListener('pointerdown',e=>{e.preventDefault();ult();nudge()});
ultEl.addEventListener('contextmenu',e=>e.preventDefault());

// Botones pequeños (pausa / sonido / pantalla completa)
function bindUtil(sel,fn){
  const b=qs(sel);
  b.addEventListener('click',e=>{e.stopPropagation();fn();b.blur()}); // blur: que ESPACIO no los vuelva a activar
}
bindUtil('.btn-pause',pause);
bindUtil('.btn-mute',mute);
bindUtil('.btn-fs',toggleFS);

// Evita zoom con pellizco / doble toque en iOS
['gesturestart','gesturechange'].forEach(ev=>document.addEventListener(ev,e=>e.preventDefault()));
document.addEventListener('touchmove',e=>{if(e.touches.length>1)e.preventDefault()},{passive:false});