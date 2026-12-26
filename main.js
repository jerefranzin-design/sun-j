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
/* o que tem: os itens entram uma vez */
;(()=>{const s=document.querySelector(".oq"),g=s&&s.querySelector(".oq__g");if(!g||!("IntersectionObserver" in window))return;s.classList.add("esp");const o=new IntersectionObserver(([e])=>{if(e.isIntersecting){o.disconnect();s.classList.remove("esp")}},{threshold:.12});o.observe(g)})();
/* barra do topo: logo pequena depois da logo grande e menu de tela cheia no celular */
;(()=>{const b=document.querySelector(".bx"),h=b.querySelector(".bx__h"),m=document.getElementById("bx-menu"),t=document.querySelector(".topo"),a=v=>{m.hidden=!v;h.setAttribute("aria-expanded",v);h.setAttribute("aria-label",v?"Fechar menu":"Abrir menu");document.body.style.overflow=v?"hidden":"";r()},r=()=>b.classList.toggle("on",!m.hidden||scrollY>t.offsetHeight*.6);h.addEventListener("click",()=>a(m.hidden));m.querySelectorAll("a").forEach(x=>x.addEventListener("click",()=>a(false)));addEventListener("keydown",e=>{if(e.key=="Escape"&&!m.hidden){a(false);h.focus()}});matchMedia("(min-width:901px)").addEventListener("change",e=>{if(e.matches&&!m.hidden)a(false)});addEventListener("scroll",r,{passive:true});r()})();
