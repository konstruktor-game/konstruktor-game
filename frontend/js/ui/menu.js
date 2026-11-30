/* =====================================================================
   SARLAVHA: kam ishlatiladigan tugmalar (Lug'at, Uslub, Tugmalar, Ovoz) bitta «Ko'proq» menyusida.
   Tugmalar o'z joyidan menyuga ko'chiriladi — ularning vazifasi va tinglovchilari o'zgarmaydi.
   ===================================================================== */
'use strict';
(()=>{const IDS=[['bGloss',"Lug'at — atamalar izohi"],['bUi','Sayt uslubi'],['bKeys','Tugmalar va klaviatura'],['bMute','Ovozni yoqish / o\'chirish']];
 const head=document.querySelector('header');if(!head)return;
 const more=document.createElement('button');more.className='hb';more.id='bMore';more.title="Ko'proq: lug'at, uslub, tugmalar, ovoz";more.innerHTML=`${IC('sliders')}<span class="hide-s">Ko'proq</span>`;
 const menu=document.createElement('div');menu.className='hMenu';menu.hidden=true;menu.setAttribute('role','menu');document.body.appendChild(menu);
 function fill(){for(const[id,t]of IDS){const b=document.getElementById(id);if(!b||b.parentNode===menu)continue;b.setAttribute('role','menuitem');if(!b.title)b.title=t;menu.appendChild(b)}}
 const anchor=document.getElementById('bAcc');(anchor&&anchor.nextSibling?head.insertBefore(more,anchor.nextSibling):head.appendChild(more));
 // boshqa skriptlar tugmalarini keyinroq qo'shadi — sahifa tayyor bo'lgach ko'chiramiz
 setTimeout(fill,0);addEventListener('load',fill);
 function place(){const r=more.getBoundingClientRect();menu.style.top=(r.bottom+6)+'px';menu.style.right=Math.max(8,innerWidth-r.right)+'px'}
 function toggle(on){fill();menu.hidden=on==null?!menu.hidden:!on;more.classList.toggle('on',!menu.hidden);if(!menu.hidden)place()}
 more.onclick=e=>{e.stopPropagation();snd('click');toggle()};
 menu.addEventListener('click',e=>{if(e.target.closest('button')&&e.target.closest('button').id!=='bMute')toggle(false)});
 addEventListener('click',e=>{if(!menu.hidden&&!menu.contains(e.target)&&e.target!==more)toggle(false)});
 addEventListener('keydown',e=>{if(e.key==='Escape'&&!menu.hidden)toggle(false)});addEventListener('resize',()=>{if(!menu.hidden)place()});
 const st=document.createElement('style');st.textContent=`
 .hMenu{position:fixed;z-index:60;min-width:230px;padding:6px;border-radius:12px;background:var(--p1);border:1px solid var(--ln2);box-shadow:0 18px 50px rgba(0,0,0,.45);backdrop-filter:blur(18px) saturate(150%);display:flex;flex-direction:column;gap:2px;animation:hmIn .16s ease}
 .hMenu[hidden]{display:none}@keyframes hmIn{from{opacity:0;transform:translateY(-4px)}to{opacity:1;transform:none}}
 .hMenu .hb{width:100%;justify-content:flex-start;padding:8px 10px;border-radius:9px}.hMenu .hb .hide-s,.hMenu .hb span{display:inline!important}
 .hMenu #bMute:before{content:'Ovoz';order:2;margin-left:2px}.hMenu #bMute{display:flex}.hMenu #bMute i{order:1}
 #bMore.on{background:var(--p2);border-color:var(--ln2);color:var(--tx)}`;document.head.appendChild(st);window.HMENU={toggle}})();
