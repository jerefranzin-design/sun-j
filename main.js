// Dados que podem mudar
// ZAP vazio: o (11) 99779-0188 não tem WhatsApp (conferido em 25/12/2026). Preencheu, os botões voltam a abrir a conversa pronta.
const ZAP="",IG="https://www.instagram.com/sunj.escoladedanca/",ABRE=18*60+15,FECHA=22*60+15; // horário: Wellhub, 25/12/2026
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],CALMO=matchMedia("(prefers-reduced-motion:reduce)").matches;
const zap=(a,m)=>{a.href=ZAP?`https://wa.me/${ZAP}?text=${encodeURIComponent(m)}`:IG;a.target="_blank";a.rel="noopener"};
$$("[data-zap]").forEach(a=>a.dataset.zap&&zap(a,a.dataset.zap));

// ---- agora ----
const FERIADO=["01-01","04-21","05-01","09-07","10-12","11-02","11-15","11-20","12-25"];
function agora(d=new Date){
 const p=Object.fromEntries(new Intl.DateTimeFormat("en-US",{timeZone:"America/Sao_Paulo",weekday:"short",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit",hourCycle:"h23"}).formatToParts(d).map(x=>[x.type,x.value]));
 const w=["Sun","Mon","Tue","Wed","Thu","Fri","Sat"].indexOf(p.weekday),m=p.hour*60+ +p.minute,util=w>0&&w<6;
 const t=FERIADO.includes(p.month+"-"+p.day)?"Feriado: confirme pelo Instagram":util&&m>=ABRE&&m<FECHA?"Aberta agora, até 22h15":util&&m<ABRE?"Abre às 18h15":w>=5||w==0?"Fechada, abre segunda às 18h15":"Fechada, abre amanhã às 18h15";
 return{t,w};
}
const pinta=()=>{const a=agora();$("#agora").textContent=a.t;$$("#trilho li").forEach(l=>l.classList.toggle("hoje",+l.dataset.d==a.w))};pinta();setInterval(pinta,30000);window.__agora=agora;

// ---- entradas ----
$$(".sobe").forEach(h=>{const t=h.textContent;h.setAttribute("aria-label",t);h.innerHTML=t.split(" ").map((w,k)=>`<span class="p" aria-hidden="true" style="--k:${k}"><i>${w}</i></span>`).join(" ")});
const ve=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add("v");ve.unobserve(e.target)}}),{threshold:.18});
$$(".sobe,.passo,figure,.trilho,.fim").forEach(e=>ve.observe(e));
new IntersectionObserver(([e])=>$("#barra").classList.toggle("v",!e.isIntersecting)).observe($(".topo"));

// ---- a pista: sete danças, um sol ----
const sen=Math.sin,PI=Math.PI;
// Quem dança é o casal da logo: balança em cima dos pés e dá um passinho no ritmo. Mesmo desenho em todas as danças.
const CASAL=new Path2D($("#par path").getAttribute("d"));
function casal(giro,passo,pulo){return(c,b,a)=>{const s=sen(b*PI/2)*a;c.save();c.translate(s*passo,-Math.abs(sen(b*PI))*pulo*a);c.rotate(s*giro);c.scale(.76,.76);c.translate(-538,-525);c.fill(CASAL,"evenodd");c.restore()}}

const DANCAS=[
 {n:"Forró",m:"forró",t:"Em par, abraçado, dois pra lá e dois pra cá.",v:1.9,f:casal(.05,4,2)},
 {n:"Jazz",m:"jazz",t:"Linha longa, chute alto e expressão.",v:1.5,f:casal(.09,2,3)},
 {n:"Sertanejo",m:"sertanejo",t:"Em par, com giro no meio da música.",v:1.8,f:casal(.05,6,2)},
 {n:"Dança do ventre",m:"dança do ventre",t:"Quadril marcado e braços sem pressa.",v:1.5,f:casal(.08,1,1)},
 {n:"Dança de salão",m:"dança de salão",t:"Um conduz, o outro responde.",v:1.2,f:casal(.07,6,0)},
 {n:"Ritmos",m:"ritmos",t:"Cada um no seu espaço, todos no mesmo passo.",v:2,f:casal(.05,3,4)},
 {n:"Vanera",m:"vanera",t:"Em par, passo ligeiro e pista inteira.",v:2.5,f:casal(.04,8,2.5)}];
const TODAS=7,cv=$("#cena"),cx=cv.getContext("2d"),palco=$("#palco");
let W=0,H=0,sel=0,sol={x:-.1,y:1,r:1},alvo=0,pega=null,mexeu=false,vis=false,ult=0,todos=0;
const est=DANCAS.map(()=>({l:0,b:0}));
const lerp=(a,b,k)=>a+(b-a)*k,mix=(a,b,k)=>`rgb(${a.map((v,i)=>Math.round(lerp(v,b[i],k)))})`;

function lugar(i){const m=W<700?W*.145:Math.max(80,W*.085),v=(W-2*m)/6,tras=i%2,alt=Math.min(H*.5,v*(W<700?2.4:1.35));return{x:m+i*v,y:H*(W<700?(tras?.7:.89):(tras?.77:.89)),e:alt*(tras?.86:1)/100}}
function solEm(i){return i==TODAS?.5:lugar(i).x/W}
function mede(){const r=palco.getBoundingClientRect(),d=Math.min(2,devicePixelRatio||1);W=r.width;H=r.height;cv.width=W*d;cv.height=H*d;cx.setTransform(d,0,0,d,0,0)}
function quadro(dt){
 // o sol anda até a dança escolhida; em "todas" sobe para o meio e cresce
 const k=1-Math.exp(-dt*(pega!=null?16:4.5)),tx=pega!=null?pega:solEm(alvo);sol.x=lerp(sol.x,tx,k);todos=lerp(todos,alvo==TODAS&&pega==null?1:0,1-Math.exp(-dt*3.5));
 const raio=Math.min(W*.075,H*.115)*(1+.6*todos),X=sol.x*W,Y=lerp(H*(.17+.36*Math.pow(sol.x-.5,2)),H*.31,todos),perto=DANCAS.map((_,i)=>Math.abs(lugar(i).x-X)),pi=perto.indexOf(Math.min(...perto));
 if(pega!=null&&pi!=sel)mostra(pi);
 cx.clearRect(0,0,W,H);
 // piso
 const fy=H*(W<700?.6:.68);cx.fillStyle="#c9a35c";cx.fillRect(0,fy,W,H-fy);cx.strokeStyle="#d1ae6c";cx.lineWidth=1.5;cx.beginPath();for(let i=-14;i<=14;i++){cx.moveTo(W/2+i*W*.05,fy);cx.lineTo(W/2+i*W*.13,H)}cx.stroke();
 est.forEach((e,i)=>{const on=alvo==TODAS&&pega==null?1:i==(pega!=null?pi:alvo)?Math.max(0,1-Math.abs(lugar(i).x-X)/(W*.1)):0;e.l=lerp(e.l,on,1-Math.exp(-dt*7));if(!CALMO)e.b+=dt*(DANCAS[i].v)*(e.l>.02?1:0)});
 // luz: um facho do sol até quem está dançando
 if(todos<.98){const i=pega!=null?pi:alvo==TODAS?sel%7:alvo,p=lugar(i),R=Math.min(W*.13,p.e*62);cx.globalAlpha=.42*est[i].l*(1-todos);cx.fillStyle="#fff8e6";cx.beginPath();cx.moveTo(X-raio*.7,Y);cx.lineTo(X+raio*.7,Y);cx.lineTo(p.x+R,p.y);cx.ellipse(p.x,p.y,R,R*.2,0,0,PI);cx.closePath();cx.fill();cx.globalAlpha=1}
 if(todos>.02){cx.globalAlpha=.42*todos;cx.fillStyle="#fff8e6";cx.beginPath();cx.ellipse(W/2,H*.88,W*.62*todos,H*.17,0,0,7);cx.fill();cx.globalAlpha=1}
 cx.fillStyle="#fff8e6";cx.beginPath();cx.arc(X,Y,raio,0,7);cx.fill();
 // raios curtos girando devagar
 cx.strokeStyle="#fff8e6";cx.lineWidth=Math.max(3,raio*.1);cx.lineCap="round";cx.beginPath();const gi=CALMO?0:performance.now()/5000;for(let i=0;i<16;i++){const a=i*PI/8+gi,r2=raio*(1.42+.12*(i%2)+(CALMO?0:.07*sen(performance.now()/260+i*2)));cx.moveTo(X+Math.cos(a)*raio*1.22,Y+sen(a)*raio*1.22);cx.lineTo(X+Math.cos(a)*r2,Y+sen(a)*r2)}cx.stroke();
 const ordem=[1,3,5,0,2,4,6];
 ordem.forEach(i=>{const e=est[i],p=lugar(i),a=CALMO?.9:e.l,b=CALMO?DANCAS[i].v*.7+.4:e.b,sk=Math.max(-1.5,Math.min(1.5,(p.x-X)/(H*.62)));
  if(e.l>.03){cx.save();cx.translate(p.x,p.y);cx.transform(p.e,0,-sk*p.e*.42,-p.e*.42*e.l,0,0);cx.fillStyle="#a98444";DANCAS[i].f(cx,b,a);cx.restore()}});
 ordem.forEach(i=>{const e=est[i],p=lugar(i),a=CALMO?.9:e.l,b=CALMO?DANCAS[i].v*.7+.4:e.b;cx.save();cx.translate(p.x,p.y);cx.scale(p.e,p.e);cx.fillStyle=mix([178,143,78],[32,30,31],Math.min(1,e.l*1.15));DANCAS[i].f(cx,b,a);cx.restore()});
}
const fichas=$("#fichas");
DANCAS.concat({n:"Todas"}).forEach((d,i)=>{const b=document.createElement("button");b.type="button";b.textContent=d.n;b.onclick=()=>{mexeu=true;vai(i)};fichas.append(b)});
function mostra(i){sel=i;[...fichas.children].forEach((b,k)=>b.setAttribute("aria-pressed",k==i));const d=DANCAS[i];
 $("#d-nome").textContent=d?d.n:"O sol brilha para todos.";$("#d-txt").textContent=d?d.t:"E para todas as danças. Não precisa escolher uma só.";
 $("#d-bt").textContent=d?"Quero dançar "+d.m:"Quero dançar de tudo";zap($("#d-bt"),d?`Olá! Vi o site da Sun J e quero dançar ${d.m}. Quais são os dias de aula?`:"Olá! Vi o site da Sun J e quero dançar de tudo um pouco. Quais são os dias de aula?")}
function vai(i){alvo=i;mostra(i);if(CALMO){sol.x=solEm(i);redesenha()}}
const redesenha=()=>{for(let i=0;i<60;i++)quadro(.05)};
const px=e=>Math.max(.02,Math.min(.98,(e.clientX-palco.getBoundingClientRect().left)/W));
palco.addEventListener("pointerdown",e=>{if(e.button)return;mexeu=true;pega=px(e);palco.classList.add("pega");try{palco.setPointerCapture(e.pointerId)}catch{}if(CALMO)redesenha()});
palco.addEventListener("pointermove",e=>{if(pega!=null){pega=px(e);if(CALMO)redesenha()}});
const solta=()=>{if(pega==null)return;const x=pega*W,d=DANCAS.map((_,i)=>Math.abs(lugar(i).x-x)),i=d.indexOf(Math.min(...d));pega=null;palco.classList.remove("pega");vai(i)};
palco.addEventListener("pointerup",solta);palco.addEventListener("pointercancel",solta);
mede();vai(0);
new ResizeObserver(()=>{mede();CALMO?redesenha():quadro(0)}).observe(palco);
let laco=0;function anda(n){if(!vis){laco=0;return}const dt=Math.min(.05,(n-ult)/1000||0);ult=n;quadro(dt);laco=requestAnimationFrame(anda)}
new IntersectionObserver(([e])=>{vis=e.isIntersecting;if(vis&&!laco&&!CALMO){ult=performance.now();laco=requestAnimationFrame(anda)}}).observe(palco);
if(!CALMO)setInterval(()=>{if(vis&&!mexeu&&!document.hidden)vai((sel+1)%8)},4200); // até alguém mexer, o sol passeia sozinho
window.__pista={vai:i=>{mexeu=true;vai(i)},get sel(){return sel},get pega(){return pega}};
