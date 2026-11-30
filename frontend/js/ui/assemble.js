/* =====================================================================
   YIG'ISH: detalni o'z qo'li bilan joyiga qo'yish (barcha turlar; erkin konstruktorda o'z tizimi bor)
   Yasalgan detal stolda yotadi. Uni sichqoncha bilan sudrab, sariq sharpa ustiga olib boring —
   yetarlicha yaqin bo'lsa «chiq» etib joyiga tushadi. Tayanchi (masalan, parrak uchun motor) hali
   qo'yilmagan bo'lsa — qo'yib bo'lmaydi. Qo'yilmagan detal simlashda va sinovda ishlamaydi.
   ===================================================================== */
'use strict';
(()=>{const prev=window.DRAGHOOK;let D=null;const FX=[];
 const R=new THREE.Raycaster(),N=new THREE.Vector2();
 function ray(e){const r=renderer.domElement.getBoundingClientRect();N.set((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1);R.setFromCamera(N,camera);return R}
 const active=()=>asmOn(B)&&!(window.FORGE&&FORGE.active)&&!insp&&explode<.01&&!(window.RULER&&RULER.active)&&!['wiring','test'].includes(step().kind);
 const tol=()=>Math.max(1.1,(model&&model.userData.size||20)*.04);   // sm: shu masofaga yaqinlashsa joyiga tushadi
 function lbl(){let el=document.getElementById('asmLbl');if(!el){el=document.createElement('div');el.id='asmLbl';el.className='fLbls';const v=$('view');if(v)v.appendChild(el)}return el}
 function burst(p,r0){for(let k=0;k<2;k++){const m=new THREE.Mesh(new THREE.RingGeometry(.92,1,64),new THREE.MeshBasicMaterial({color:k?'#2fcf7a':'#ffc24a',transparent:true,depthWrite:false,side:THREE.DoubleSide}));m.rotation.x=-Math.PI/2;m.position.copy(p);m.renderOrder=25;scene.add(m);FX.push({m,t:-k*.12,r0})}}
 // yo'nalish chizig'i (detaldan sharpagacha) va sharpani yoritish materiali
 const guideMat=new THREE.LineDashedMaterial({color:'#ffc24a',dashSize:.6,gapSize:.4,depthTest:false,transparent:true,opacity:.9});
 const hlMat=new THREE.MeshBasicMaterial({color:'#ffc24a',transparent:true,opacity:.55,depthWrite:false}),okMat=new THREE.MeshBasicMaterial({color:'#2fcf7a',transparent:true,opacity:.6,depthWrite:false});
 let guide=null;function setGuide(a,b,ok){if(!guide){guide=new THREE.Line(new THREE.BufferGeometry().setFromPoints([new V3(),new V3()]),guideMat);guide.renderOrder=26;guide.frustumCulled=false;scene.add(guide)}
  guide.visible=true;guide.geometry.setFromPoints([a,b]);guide.computeLineDistances();guideMat.color.set(ok?'#2fcf7a':'#ffc24a')}
 const hideGuide=()=>{if(guide)guide.visible=false};
 function ghostsOf(slot){return model?model.children.filter(c=>c.userData.goalOf===slot):[]}
 function paintGhost(slot,mat){for(const g of ghostsOf(slot))g.traverse(m=>{if(m.isMesh||m.isLine)m.material=mat})}
 const MAG=52; // px: ekranda sharpaga shuncha yaqinlashsa — detal unga «yopishadi»
 let last=0;(function tick(t){requestAnimationFrame(tick);const dt=Math.min(.05,(t-last)/1000||0);last=t;
  for(let i=FX.length-1;i>=0;i--){const f=FX[i];f.t+=dt;if(f.t<0)continue;const k=f.t/.7;f.m.scale.setScalar(f.r0*(1+k*1.6));f.m.material.opacity=Math.max(0,1-k);if(k>=1){scene.remove(f.m);f.m.geometry.dispose();f.m.material.dispose();FX.splice(i,1)}}
  const el=document.getElementById('asmLbl');if(!D){hideGuide();if(el)el.innerHTML='';return}
  const o=D.o,h=o.userData.home,bs=o.userData.base,my=model.position.y;
  // detal kerakli balandlikka silliq ko'tariladi (sharpa sathi + g'ildirak bilan qo'shimcha)
  const ty=D.snap?h.y:h.y+D.lift;bs.y+=(ty-bs.y)*Math.min(1,dt*12);
  const pw=o.position.clone();pw.y+=my;const hw=h.clone();hw.y+=my;setGuide(pw,hw,D.snap);
  if(!el)return;const dist=Math.hypot(bs.x-h.x,bs.z-h.z),p=pw.clone();p.y+=Math.max(1.5,(model.userData.size||20)*.05);p.project(camera);const r=$('view').getBoundingClientRect();
  el.innerHTML=p.z<1?`<div class="fLbl ${D.snap?'done':'next'}" style="left:${(p.x+1)/2*r.width}px;top:${(1-p.y)/2*r.height}px">${D.snap?"Qo'yib yuboring — joyiga tushadi":`Joyigacha ${fmt(dist*10)} mm${Math.abs(D.lift)>.05?` · balandlik ${D.lift>0?'+':''}${fmt(D.lift*10)} mm`:''}`}</div>`:''})(0);
 function scrOf(v){const r=renderer.domElement.getBoundingClientRect(),q=v.clone().project(camera);return[r.left+(q.x+1)/2*r.width,r.top+(1-q.y)/2*r.height,q.z]}
 // sudrash paytida g'ildirakcha — detalni tepaga / pastga (kamera yaqinlashmaydi)
 renderer.domElement.addEventListener('wheel',e=>{if(!D)return;e.preventDefault();e.stopImmediatePropagation();const s=(model&&model.userData.size||20)*.02;D.lift=clamp(D.lift-Math.sign(e.deltaY)*s,-(model.userData.size||20)*.5,(model.userData.size||20)*1.2);
  D.pl.constant=-(D.o.userData.home.y+D.lift+model.position.y)},{passive:false,capture:true});
 window.DRAGHOOK={
  down(e){if(window.FORGE&&FORGE.active)return FORGE.dragDown(e);if(B&&B.type==='free')return prev?prev.down(e):false;if(!active()||!model)return false;
   let o=pickAt(e,model);while(o&&!o.userData.tray)o=o.parent;if(!o||!o.userData.tray)return false;
   // tekislik — sharpa balandligida: detal sichqoncha ortidan sharpa bilan bir sathda yuradi
   const h=o.userData.home,pl=new THREE.Plane(new V3(0,1,0),-(h.y+model.position.y)),pt=new V3();if(!ray(e).ray.intersectPlane(pl,pt))return false;
   const bs=o.userData.base,c=new V3(bs.x,0,bs.z);
   // detal ushlangan joyi (kursor) ostida qolsin: ushlangan nuqtaning sharpa sathiga proyeksiyasi
   D={o,pl,off:new V3(c.x-pt.x,0,c.z-pt.z),moved:false,lift:0,snap:false,slot:o.userData.slot};
   if(Math.hypot(D.off.x,D.off.z)>(model.userData.size||20)*.6)D.off.set(0,0,0);
   paintGhost(D.slot,hlMat);lbl();renderer.domElement.style.cursor='grabbing';snd('click');return true},
  move(e){if(window.FORGE&&FORGE.dragging)return FORGE.dragMove(e);if(B&&B.type==='free')return prev&&prev.move(e);if(!D)return;const pt=new V3();if(!ray(e).ray.intersectPlane(D.pl,pt))return;
   const bs=D.o.userData.base,h=D.o.userData.home;bs.x=pt.x+D.off.x;bs.z=pt.z+D.off.z;D.moved=true;
   // magnit: kursor ekranda sharpaga yaqin bo'lsa — detal sharpaga yopishadi
   const hw=h.clone();hw.y+=model.position.y;const[sx,sy,sz]=scrOf(hw),near=sz<1&&Math.hypot(e.clientX-sx,e.clientY-sy)<MAG;
   const was=D.snap;D.snap=near||Math.hypot(bs.x-h.x,bs.z-h.z)<=tol();if(D.snap){bs.x=h.x;bs.z=h.z}
   if(D.snap!==was){paintGhost(D.slot,D.snap?okMat:hlMat);if(D.snap)snd('click',.6)}},
  up(e){if(window.FORGE&&FORGE.dragging)return FORGE.dragUp(e);if(B&&B.type==='free')return prev?prev.up(e):false;const d=D;D=null;hideGuide();renderer.domElement.style.cursor='';if(!d)return false;if(!d.moved){rebuild();return false}
   const o=d.o,slot=o.userData.slot,h=o.userData.home;
   if(!d.snap){snd('place');rebuild();return true}
   const need=slotReq(T,slot).filter(r=>!placed(B,r));
   if(need.length){stat().err++;saveLocal();toast(`${IC('warn')} Avval tayanch detalni joyiga qo'ying: ${esc(need.map(r=>glossName(slotLabel(T,r))).slice(0,3).join(', '))}`,2800);snd('err');rebuild();return true}
   pushUndo();B.pl=B.pl||{};B.pl[slot]=true;const p=h.clone();p.y+=model.position.y+.05;const bb=new THREE.Box3().setFromObject(o),s=bb.getSize(new V3());burst(p,Math.max(.8,Math.max(s.x,s.z)*.6));
   snd('screw');setTimeout(()=>snd('ok'),160);commit();
   const all=T.steps.filter(x=>x.slots&&x.kind!=='paint').flatMap(x=>x.slots(B)),n=all.filter(x=>placed(B,x)).length;
   toast(`${IC('ok')} ${esc(glossName(slotLabel(T,slot)))} joyiga o'rnatildi · ${n}/${all.length}${n===all.length?" — yig'ish tugadi!":''}`,2400);
   if(n===all.length&&!stat().done){stat().done=Date.now();saveLocal();setTimeout(result,900)}return true}};
 // ---------- yig'ish hisoblagichi: vaqt, xatolar, natija (1–3 yulduz) va har bir tur bo'yicha rekord ----------
 const stat=()=>(B.asmSt=B.asmSt||{t0:0,err:0,done:0});
 const allSlots=()=>T.steps.filter(x=>x.slots&&x.kind!=='paint').flatMap(x=>x.slots(B));
 const mmss=ms=>{const s=Math.max(0,Math.round(ms/1000));return`${String(Math.floor(s/60)).padStart(2,'0')}:${String(s%60).padStart(2,'0')}`};
 function stars(ms,err,n){const s=ms/1000;return err===0&&s<=n*25?3:err<=2&&s<=n*45?2:1}
 function result(){const st=stat(),n=allSlots().length,ms=st.done-st.t0,sv=stars(ms,st.err,n),key='konstruktor.best.'+B.type;let best=null;try{best=JSON.parse(localStorage.getItem(key)||'null')}catch(e){}
  const rec=!best||sv>best.stars||(sv===best.stars&&ms<best.ms);if(rec)try{localStorage.setItem(key,JSON.stringify({ms,err:st.err,stars:sv,at:Date.now()}))}catch(e){}
  openModal(`<div class="asmRes"><div class="asmStars">${[1,2,3].map(k=>`<i class="i i-trophy ${k<=sv?'on':''}"></i>`).join('')}</div><h2>Yig'ish tugadi!</h2><p class="note">${esc(TYPES[B.type].name)} — ${n} ta detal o'z qo'lingiz bilan joyiga qo'yildi.</p>
   <div class="asmGrid"><div><b>${mmss(ms)}</b><span>Vaqt</span></div><div><b>${st.err}</b><span>Xato urinish</span></div><div><b>${sv}/3</b><span>Natija</span></div></div>
   <p class="note">${rec?`${IC('ok')} <b>Yangi rekord!</b>`:`Eng yaxshi natija: <b>${best.stars}/3</b>, ${mmss(best.ms)}`} 3 yulduz uchun: xatosiz va har bir detalga o'rtacha 25 soniyadan kam.</p>
   <div class="row" style="margin-top:10px"><button class="btn pri" id="asmNext">${IC('right')} Simlashga o'tish</button><button class="btn" id="asmStay">Yopish</button></div></div>`);
  snd('ok');$('asmStay').onclick=closeModal;$('asmNext').onclick=()=>{closeModal();const i=T.steps.findIndex(s=>s.kind==='wiring');if(i>=0)goStep(i)}}
 // 3D oynada jonli hisoblagich
 const badge=document.createElement('div');badge.className='asmBadge';badge.hidden=true;
 setInterval(()=>{const v=$('view');if(v&&!badge.isConnected)v.appendChild(badge);if(!B||!asmOn(B)||['wiring','test'].includes(step().kind)){badge.hidden=true;return}
  const all=allSlots(),st=stat();if(!st.t0&&all.some(x=>B.inst[x])){st.t0=Date.now();saveLocal()}if(!st.t0){badge.hidden=true;return}
  const n=all.filter(x=>placed(B,x)).length,ms=(st.done||Date.now())-st.t0;badge.hidden=false;badge.classList.toggle('done',!!st.done);
  badge.innerHTML=`${IC(st.done?'trophy':'wrench')} Yig'ish <b>${n}/${all.length}</b> · ${mmss(ms)}${st.err?` · xato ${st.err}`:''}`},500);
 const css=document.createElement('style');css.textContent=`.asmBadge{position:absolute;left:12px;bottom:54px;z-index:4;padding:5px 10px;border-radius:9px;font-size:12px;font-weight:500;color:var(--tx2);background:rgba(10,14,21,.72);border:1px solid var(--ln2);backdrop-filter:blur(10px);font-variant-numeric:tabular-nums;pointer-events:none}
 .asmBadge b{color:var(--tx)}.asmBadge i{width:13px;height:13px;vertical-align:-2px;color:var(--ac)}.asmBadge.done{border-color:rgba(47,207,122,.5)}.asmBadge[hidden]{display:none}
 .asmRes{text-align:center;max-width:420px;margin:0 auto}.asmStars{display:flex;justify-content:center;gap:10px;margin:4px 0 8px}.asmStars i{width:40px;height:40px;color:var(--p4);transition:color .3s}.asmStars i.on{color:var(--ac);filter:drop-shadow(0 0 12px var(--ac))}
 .asmGrid{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:12px 0}.asmGrid div{padding:10px;border-radius:11px;background:var(--p2);border:1px solid var(--ln)}.asmGrid b{display:block;font-size:20px}.asmGrid span{font-size:11px;color:var(--mu)}
 .asmRes .row{justify-content:center}:root[data-ui=studio] .asmBadge{background:rgba(255,255,255,.92)}`;document.head.appendChild(css);window.ASM={result,stat};
 // stoldagi detal ustiga kelganda — «ushlash» kursori
 renderer.domElement.addEventListener('pointermove',e=>{if(D||!B||B.type==='free'||!active()||!model||e.buttons)return;let o=pickAt(e,model);while(o&&!o.userData.tray)o=o.parent;if(o&&o.userData.tray)renderer.domElement.style.cursor='grab'});
})();
