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
 let last=0;(function tick(t){requestAnimationFrame(tick);const dt=Math.min(.05,(t-last)/1000||0);last=t;
  for(let i=FX.length-1;i>=0;i--){const f=FX[i];f.t+=dt;if(f.t<0)continue;const k=f.t/.7;f.m.scale.setScalar(f.r0*(1+k*1.6));f.m.material.opacity=Math.max(0,1-k);if(k>=1){scene.remove(f.m);f.m.geometry.dispose();f.m.material.dispose();FX.splice(i,1)}}
  const el=document.getElementById('asmLbl');if(!el)return;if(!D){el.innerHTML='';return}
  const o=D.o,dist=Math.hypot(o.userData.base.x-o.userData.home.x,o.userData.base.z-o.userData.home.z),p=o.position.clone();p.y+=model.position.y+2;p.project(camera);const r=$('view').getBoundingClientRect();
  el.innerHTML=p.z<1?`<div class="fLbl ${dist<=tol()?'done':'next'}" style="left:${(p.x+1)/2*r.width}px;top:${(1-p.y)/2*r.height}px">${dist<=tol()?"Qo'yib yuboring — joyiga tushadi":`Joyigacha ${fmt(dist*10)} mm`}</div>`:''})(0);
 window.DRAGHOOK={
  down(e){if(B&&B.type==='free')return prev?prev.down(e):false;if(!active()||!model)return false;
   let o=pickAt(e,model);while(o&&!o.userData.tray)o=o.parent;if(!o||!o.userData.tray)return false;
   const pl=new THREE.Plane(new V3(0,1,0),-(o.userData.base.y+model.position.y)),pt=new V3();if(!ray(e).ray.intersectPlane(pl,pt))return false;
   D={o,pl,off:new V3(o.userData.base.x-pt.x,0,o.userData.base.z-pt.z),moved:false};lbl();renderer.domElement.style.cursor='grabbing';return true},
  move(e){if(B&&B.type==='free')return prev&&prev.move(e);if(!D)return;const pt=new V3();if(!ray(e).ray.intersectPlane(D.pl,pt))return;
   D.o.userData.base.x=pt.x+D.off.x;D.o.userData.base.z=pt.z+D.off.z;D.moved=true},
  up(e){if(B&&B.type==='free')return prev?prev.up(e):false;const d=D;D=null;renderer.domElement.style.cursor='';if(!d)return false;if(!d.moved)return false;
   const o=d.o,slot=o.userData.slot,h=o.userData.home,dist=Math.hypot(o.userData.base.x-h.x,o.userData.base.z-h.z);
   if(dist>tol()){snd('place');return true}
   const need=slotReq(T,slot).filter(r=>!placed(B,r));
   if(need.length){toast(`${IC('warn')} Avval tayanch detalni joyiga qo'ying: ${esc(need.map(r=>glossName(slotLabel(T,r))).slice(0,3).join(', '))}`,2800);snd('err');rebuild();return true}
   pushUndo();B.pl=B.pl||{};B.pl[slot]=true;const p=h.clone();p.y+=model.position.y+.05;const bb=new THREE.Box3().setFromObject(o),s=bb.getSize(new V3());burst(p,Math.max(.8,Math.max(s.x,s.z)*.6));
   snd('screw');setTimeout(()=>snd('ok'),160);commit();
   const all=T.steps.filter(x=>x.slots&&x.kind!=='paint').flatMap(x=>x.slots(B)),n=all.filter(x=>placed(B,x)).length;
   toast(`${IC('ok')} ${esc(glossName(slotLabel(T,slot)))} joyiga o'rnatildi · ${n}/${all.length}${n===all.length?" — yig'ish tugadi!":''}`,2400);return true}};
 // stoldagi detal ustiga kelganda — «ushlash» kursori
 renderer.domElement.addEventListener('pointermove',e=>{if(D||!B||B.type==='free'||!active()||!model||e.buttons)return;let o=pickAt(e,model);while(o&&!o.userData.tray)o=o.parent;if(o&&o.userData.tray)renderer.domElement.style.cursor='grab'});
})();
