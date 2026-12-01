/* =====================================================================
   GUSENITSALI TANK (RC, ikki motorli, gusenitsa bilan burilish — skid steer)
     tezlik            v = rpm / uzatma · π · d_yetakchi / 60
     qiyalikka chiqish θ = min(atan μ, asin(F_motor / m·g))
     burilish          gusenitsa uzunligi / koleya (L/B) 1,2–1,8 bo'lsa oson buriladi
     yerga bosim       p = m·g / (2 · b · L)
   ===================================================================== */
(()=>{
const NOM={lipo:3.7,nimh:1.2},MU={rubber:.9,plastic:.55,metal:.75},DENS={rubber:1.2,plastic:1.05,metal:7.8};
const T={id:'tank',name:'Gusenitsali tank',ic:'tank',desc:"Tank: korpus, gusenitsalar, yetakchi va tayanch g'ildiraklar, aylanuvchi minora.",defPreset:'t116',defPurpose:'terrain',
 purposes:{terrain:{t:"Yo'lsizlik",note:'Qiyalikka chiqish va yopishish'},scale:{t:'Maket (scale)',note:'Haqiqiy tank kabi sekin va real'}},
 colors:{hull:'#4b5320',turret:'#4b5320',track:'#2b2b2b',wheels:'#3a3f2a',accent:'#c8b88a'},
 paint:[['hull','Korpus'],['turret','Minora'],['track','Gusenitsa'],['wheels',"G'ildiraklar"],['accent','Belgilar']],
 spec:{
  hull:{t:'Korpus',ic:'chassis',g:'thull',f:[{k:'len',l:'Uzunligi',min:250,max:800,step:5,u:'mm'},{k:'wid',l:'Eni (korpus)',min:120,max:400,step:5,u:'mm'},{k:'h',l:'Balandligi',min:60,max:200,step:5,u:'mm'},{k:'mat',l:'Material',type:'sel',o:{plastic:'Plastik (ABS)',alu:'Alyuminiy',steel:"Po'lat"},g:'material'}]},
  track:{t:'Gusenitsa',ic:'chassis',g:'tracks',f:[{k:'w',l:'Eni',min:20,max:90,step:1,u:'mm'},{k:'pitch',l:"Zveno qadami",min:6,max:25,step:1,u:'mm'},{k:'mat',l:'Material',type:'sel',o:{rubber:'Rezina',plastic:'Plastik zvenolar',metal:'Metall zvenolar'},g:'material'},{k:'n',l:"Tayanch g'ildiraklar (bir tomonda)",min:3,max:8,step:1,u:'ta',g:'roadwheel'},{k:'sp',l:"Yetakchi g'ildirak diametri",min:25,max:90,step:1,u:'mm',g:'sprocket'}]},
  motor:{t:"Motorlar (2 ta)",ic:'motor',g:'brushed',f:[{k:'d',l:'Korpus diametri',min:20,max:42,step:1,u:'mm'},{k:'len',l:'Korpus uzunligi',min:25,max:70,step:1,u:'mm'},{k:'kv',l:"Aylanish (1 V ga)",min:500,max:4000,step:50,u:'rpm/V',g:'kv'}]},
  gear:{t:'Reduktorlar',ic:'gear',g:'gear',f:[{k:'ratio',l:'Uzatma nisbati',min:8,max:120,step:1,u:':1',g:'gear'},{k:'mat',l:'Tishlilar',type:'sel',o:{plastic:'Plastik',metal:'Metall'}}]},
  turret:{t:'Minora',ic:'target',g:'turret',f:[{k:'on',l:"Aylanuvchi minora",type:'bool'},{k:'barrel',l:"Stvol uzunligi",min:60,max:400,step:5,u:'mm'},{k:'cam',l:'FPV kamera (stvolda)',type:'bool',g:'cam'}]},
  esc:{t:'Ikki kanalli ESC',ic:'bolt',g:'esc',f:[{k:'a',l:'Tok (har bir kanal)',min:5,max:80,step:1,u:'A',g:'escA'},{k:'mix',l:'Ichki aralashtirish (mix)',type:'bool',g:'mixing'}]},
  rx:{t:'Qabul qilgich',ic:'antenna',g:'rx',f:[{k:'ch',l:'Kanallar',type:'sel',o:{4:'4 kanal',6:'6 kanal'},g:'channel'}]},
  bat:{t:'Batareya',ic:'battery',g:'battery',f:[{k:'chem',l:'Kimyo',type:'sel',o:{lipo:'LiPo',nimh:'NiMH'},g:'chem'},{k:'cells',l:'Yacheykalar',min:2,max:12,step:1,u:'S',g:'cells'},{k:'mah',l:"Sig'im",min:800,max:8000,step:100,u:'mAh',g:'mah'}]}},
 presets:{
  t116:{name:'1/16 o\'quv tanki',desc:'Plastik, 2S LiPo, aylanuvchi minora',purpose:'scale',p:{hull:{len:420,wid:170,h:100,mat:'plastic'},track:{w:40,pitch:12,mat:'plastic',n:5,sp:45},motor:{d:28,len:38,kv:2000},gear:{ratio:30,mat:'metal'},turret:{on:true,barrel:180,cam:false},esc:{a:15,mix:true},rx:{ch:6},bat:{chem:'lipo',cells:2,mah:3000}}},
  rover:{name:"Gusenitsali rover (FPV)",desc:'Rezina gusenitsa, qiyalikka chiqadi',purpose:'terrain',p:{hull:{len:340,wid:220,h:90,mat:'alu'},track:{w:60,pitch:10,mat:'rubber',n:4,sp:60},motor:{d:36,len:50,kv:1100},gear:{ratio:25,mat:'metal'},turret:{on:false,barrel:60,cam:true},esc:{a:30,mix:true},rx:{ch:4},bat:{chem:'lipo',cells:3,mah:5000}}},
  heavy:{name:"Og'ir metall tank 1/10",desc:"Metall gusenitsa, kuchli",purpose:'scale',p:{hull:{len:700,wid:300,h:160,mat:'steel'},track:{w:70,pitch:18,mat:'metal',n:7,sp:80},motor:{d:40,len:60,kv:900},gear:{ratio:45,mat:'metal'},turret:{on:true,barrel:380,cam:false},esc:{a:50,mix:true},rx:{ch:6},bat:{chem:'lipo',cells:4,mah:6000}}}},
 steps:[
  {id:'hull',t:'Korpus',ic:'chassis',cats:['hull'],slots:()=>['hull'],intro:"Korpus — barcha mexanizmlar joylashadigan quti. Pastki qismi (tub) yerdan baland bo'lsa, to'siqlardan oson o'tadi."},
  {id:'drive',t:'Motorlar va reduktorlar',ic:'motor',cats:['motor','gear'],slots:()=>['motL','motR','gear'],intro:"Har bir gusenitsaning o'z motori bor. Reduktor tezlikni kamaytirib, kuchni oshiradi — tank sekin, lekin juda kuchli."},
  {id:'run',t:"Yurish qismi va gusenitsa",ic:'chassis',cats:['track'],slots:()=>['wheels','trackL','trackR'],intro:"Yetakchi g'ildirak (tishli) gusenitsani tortadi, tayanch g'ildiraklar og'irlikni yerga tarqatadi, orqa yo'naltiruvchi g'ildirak gusenitsani taranglaydi."},
  {id:'turret',t:'Minora',ic:'target',cats:['turret'],slots:B=>B.p.turret.on?['turret','tsv']:['turret'],intro:"Minora servo yoki kichik motor bilan aylanadi. Stvolga FPV kamera o'rnatilsa — kuzatuv roveri bo'ladi."},
  {id:'elec',t:'ESC va qabul qilgich',ic:'bolt',cats:['esc','rx'],slots:()=>['esc','rx'],intro:"Ikki kanalli ESC gaz va rul buyrug'ini aralashtiradi: oldinga — ikkala gusenitsa birga, burilish — biri tez, biri sekin yoki teskari."},
  {id:'wiring',kind:'wiring',t:'Ulash (simlar)',ic:'plug',intro:"CH1 — burilish, CH2 — gaz, CH4 — minora. Motor simlari teskari ulansa, o'sha gusenitsa orqaga yuradi."},
  {id:'battery',t:'Batareya va qopqoq',ic:'battery',cats:['bat'],slots:()=>['bat','lid'],intro:"Batareya korpus tubiga — og'irlik markazi past bo'lsa, tank qiyalikda ag'darilmaydi."},
  {id:'paint',kind:'paint',t:'Dizayn va rang',ic:'palette'},{id:'check',kind:'check',t:'Tekshiruv va hisob-kitob',ic:'chart'},{id:'test',kind:'test',t:'Maydonda sinov',ic:'flag'},{id:'bom',kind:'bom',t:"Detallar ro'yxati",ic:'list'}],
 req:{motL:'hull',motR:'hull',gear:'motL',wheels:'gear',trackL:'wheels',trackR:'wheels',turret:'hull',tsv:'turret',esc:'hull',rx:'esc',bat:'esc',lid:'bat'},
 labels:{hull:'thull',motL:'brushed',motR:'brushed',gear:'gear',wheels:'roadwheel',trackL:'tracks',trackR:'tracks',turret:'turret',tsv:'servo',esc:'esc',rx:'rx',bat:'battery',lid:'plate'}};
T.derive=B=>{const p=B.p,h=p.hull,tr=p.track,g=9.81,Vn=p.bat.cells*NOM[p.bat.chem],V=Vn*.92;
 const Lh=h.len/1000,Wh=h.wid/1000,rs=Math.max(tr.sp/2000,h.h/1000*.3),Lc=Lh-2*rs*.6,perim=2*(Lh-2*rs)+2*Math.PI*rs;
 const wHull=2*(Lh*Wh+Lh*h.h/1000+Wh*h.h/1000)*{plastic:2.5,alu:1.6,steel:1.2}[h.mat]/1000*{plastic:1050,alu:2700,steel:7850}[h.mat]*1000;
 const wTrack=2*perim*tr.w/1000*.004*DENS[tr.mat]*1e6*(tr.mat==='metal'?.45:1),wWheels=2*(tr.n+2)*(rs*1000*.75)**2*.012*(tr.mat==='metal'?1.4:1),wMot=2*(.0029*p.motor.d*p.motor.d*p.motor.len+10),wGear=2*(p.gear.mat==='metal'?55:25);
 const wTur=p.turret.on?Wh*Lh*.35*h.h/1000*.45*1e6*.18+p.turret.barrel*.15+(p.turret.cam?15:0):p.turret.cam?25:0,wBat=p.bat.chem==='lipo'?p.bat.cells*p.bat.mah*.026+12:p.bat.cells*p.bat.mah*.012+15,wEl=30+p.esc.a*.6;
 const AUW=wHull+wTrack+wWheels+wMot+wGear+wTur+wBat+wEl,m=AUW/1000;
 const rpm=p.motor.kv*V*.85,v=rpm/p.gear.ratio*Math.PI*tr.sp/1000/60,Pm=.0012*p.motor.d*p.motor.d*p.motor.len,eff=p.gear.mat==='metal'?.8:.7;
 const Fm=2*Pm*eff*.6/Math.max(v*.3,.05),mu=MU[tr.mat],climb=Math.min(Math.atan(mu),Math.asin(Math.min(1,Fm/(m*g))))*180/Math.PI;
 const track=Wh+2*tr.w/1000*.5+.01,LB=Lc/track,press=m*g/(2*tr.w/1000*Lc)/1000,Ist=Pm*2.5/V,Iavg=2*Pm*.5/V+.2,tRun=p.bat.mah/1000*.8/Iavg*60;
 return{AUW,m,v,vTop:v,rpm,Pm,Fm,mu,climb,LB,press,Ist,Iavg,tRun,track,Lc,rs,V,Vn,wHull,wTrack,wWheels,wMot,wGear,wTur,wBat,
  parts:[['Korpus',wHull],['Gusenitsalar',wTrack],["G'ildiraklar",wWheels],['Motorlar',wMot],['Reduktorlar',wGear],['Minora',wTur],['Batareya',wBat],['Elektronika',wEl]],
  table:[10,20,30,40,50,60,70,80,90,100].map(t=>{const sp=v*t/100,pw=2*Pm*.3*t/100+2;return{t,thrust:sp*3.6,watt:pw,amp:pw/V,eff:pw>0?sp*3.6/pw*100:0}})}};
T.metrics=(B,D)=>[{l:"Og'irlik",v:fmt(D.AUW/1000,2)+' kg'},{l:'Tezlik',v:fmt(D.v*3.6,1)+' km/soat'},{l:'Qiyalikka chiqish',v:fmt(D.climb)+'°',lvl:D.climb<20?'warn':'ok'},{l:'L / B',v:fmt(D.LB,2),lvl:D.LB>2?'bad':D.LB>1.8||D.LB<1?'warn':'ok'},{l:'Yerga bosim',v:fmt(D.press,1)+' kPa'},{l:'Ishlash vaqti',v:fmt(D.tRun)+' daq'}];
T.issues=(B,D)=>{const p=B.p,L=[],add=(l,t,y)=>L.push({lvl:l,t,why:y});
 if(D.LB>2)add('bad',`Burila olmaydi: L/B = ${fmt(D.LB,2)}`,"Gusenitsa juda uzun yoki koleya tor — joyida burilishda motorlar to'xtab qoladi. Korpusni kengaytiring yoki qisqartiring (1,2–1,8).");else if(D.LB>1.8)add('warn',`Qiyin buriladi (L/B ${fmt(D.LB,2)})`,'');else if(D.LB<1)add('warn',`To'g'ri yurishi beqaror (L/B ${fmt(D.LB,2)})`,"Qisqa gusenitsa — tank chayqaladi va to'g'ri yurmaydi.");
 if(D.Ist>p.esc.a)add('bad',`ESC toki yetmaydi: start ${fmt(D.Ist,1)} A > ${p.esc.a} A`,"Burilishda motorlar yuklanadi — ESC kuyadi. Kuchliroq ESC yoki kattaroq uzatma.");
 if(D.v*3.6>15&&p.gear.mat==='plastic')add('warn','Plastik tishlilar yuqori tezlikda yeyiladi','Metall reduktor oling.');
 if(D.climb<20)add('warn',`Qiyalikka kuchsiz (${fmt(D.climb)}°)`,D.mu<.7?"Plastik gusenitsa sirpanadi — rezina qoplama qo'shing.":"Uzatmani oshiring (kuch ko'payadi).");
 if(!p.esc.mix)add('warn',"Aralashtirish (mix) o'chiq","Pultda aralashtirish sozlanmasa, har bir gusenitsa alohida tayoqcha bilan boshqariladi.");
 if(D.v*3.6<1.5)add('warn',`Juda sekin (${fmt(D.v*3.6,1)} km/soat)`,'Uzatmani kamaytiring yoki KV ni oshiring.');
 if(p.track.pitch>p.track.sp*.45)add('warn','Zveno qadami yetakchi g\'ildirakka nisbatan katta',"Gusenitsa tishlardan sakrab chiqadi.");
 if(p.turret.barrel/10>p.hull.len/10*.9)add('info','Stvol uzun',"Burilishda to'siqlarga ilinadi.");
 return L};
T.catInfo=(cat,d,p,a)=>{a('Tezlik',fmt(d.v*3.6,1)+' km/soat');a('Qiyalik',fmt(d.climb)+'°');a('L/B (burilish)',fmt(d.LB,2));if(cat==='esc'||cat==='motor')a('Start toki',fmt(d.Ist,1)+' A');if(cat==='bat')a('Ishlash vaqti',fmt(d.tRun)+' daq');a("Og'irlik",fmt(d.AUW)+' g')};
T.ext=D=>[['Tortish kuchi',fmt(D.Fm,1)+' N'],['Yopishish μ',fmt(D.mu,2)],['Tayanch uzunligi',fmt(D.Lc*1000)+' mm'],['Koleya',fmt(D.track*1000)+' mm'],["O'rtacha tok",fmt(D.Iavg,1)+' A'],['Motor quvvati',fmt(D.Pm)+' W × 2']];
T.wiring=B=>({boards:[{id:'esc',label:`Ikki kanalli ESC ${B.p.esc.a}A`,x:220,y:240,w:240,h:180,need:'esc',pads:[{id:'VBAT+',t:'vbat',x:280,y:420,l:'+'},{id:'VBAT-',t:'gnd',x:360,y:420,l:'−'},{id:'ML+',t:'motor',x:240,y:240,l:'A+'},{id:'ML-',t:'motor',x:290,y:240,l:'A−'},{id:'MR+',t:'motor',x:390,y:240,l:'B+'},{id:'MR-',t:'motor',x:440,y:240,l:'B−'}]},
  {id:'rx',label:`Qabul qilgich (${B.p.rx.ch} kanal)`,x:620,y:220,w:180,h:220,need:'rx',pads:Array.from({length:+B.p.rx.ch},(_,i)=>({id:'CH'+(i+1),t:'ch',x:620,y:240+i*(180/(B.p.rx.ch-1)),l:'CH'+(i+1)}))}],
 comps:[{id:'motL',label:'Chap motor',x:230,y:100,need:'motL',wires:[{id:'mLa',l:'+',col:'#e53935',kind:'motor',ok:['ML+','ML-'],grp:'mL',w:3},{id:'mLb',l:'−',col:'#222',kind:'motor',ok:['ML-','ML+'],grp:'mL',w:3}]},
  {id:'motR',label:"O'ng motor",x:430,y:100,need:'motR',wires:[{id:'mRa',l:'+',col:'#e53935',kind:'motor',ok:['MR+','MR-'],grp:'mR',w:3},{id:'mRb',l:'−',col:'#222',kind:'motor',ok:['MR-','MR+'],grp:'mR',w:3}]},
  {id:'xt60',label:'Batareya kabeli',x:320,y:590,need:'esc',wires:[{id:'bat+',l:'+',col:'#e53935',kind:'bat+',ok:['VBAT+'],w:4},{id:'bat-',l:'−',col:'#222',kind:'bat-',ok:['VBAT-'],w:4}]},
  {id:'escsig',label:'ESC: gaz',x:520,y:520,need:'esc',wires:[{id:'escsig',l:'gaz',col:'#ff9800',kind:'servo',ok:['CH2'],grp:'ch',w:3}]},
  {id:'escsig2',label:'ESC: burilish',x:520,y:600,need:'esc',wires:[{id:'escsig2',l:'rul',col:'#ffb74d',kind:'servo',ok:['CH1'],grp:'ch',w:3}]},
  ...(B.p.turret.on?[{id:'tsv',label:'Minora servosi',x:930,y:300,need:'tsv',wires:[{id:'wtsv',l:'servo',col:'#ff9800',kind:'servo',ok:['CH4'],grp:'ch',w:3}]}]:[])],
 hint:"CH1 — burilish, CH2 — gaz, CH4 — minora. Motor simlarining qutbi teskari bo'lsa, gusenitsa orqaga yuradi — ikki simni almashtiring."});
T.wextra=B=>{const w=B.wires;return{revL:w.mLa==='ML-'&&w.mLb==='ML+',revR:w.mRa==='MR-'&&w.mRb==='MR+'}};
// ---------- 3D model (sm) ----------
function trackPath(L,rs,yc){const zF=-L/2+rs,zR=L/2-rs,straight=zR-zF,P=2*straight+2*Math.PI*rs;return{P,at:s=>{s=((s%P)+P)%P;if(s<straight)return[zF+s,yc-rs,0];s-=straight;if(s<Math.PI*rs){const a=s/rs;return[zR+Math.sin(a)*rs,yc-Math.cos(a)*rs,a]}s-=Math.PI*rs;if(s<straight)return[zR-s,yc+rs,Math.PI];s-=straight;const a=s/rs+Math.PI;return[zF+Math.sin(a)*rs,yc-Math.cos(a)*rs,a]}}}
// kamuflyaj bo'yoq: asosiy rangdan 3 ta dog' rangi, tirnalish va kir (PBR: g'adir-budur, bump)
const tkCamo=(col,kind)=>MAT('tkcamo'+col+kind,()=>{const mk=(h,s,l)=>new THREE.Color(col).offsetHSL(h,s,l).getStyle();
 const tx=ctex('tkcamo'+col,256,256,(g,w,h)=>{g.fillStyle=col;g.fillRect(0,0,w,h);const cl=[mk(0,-.03,-.05),mk(.015,-.05,.05),mk(-.01,0,-.11)];let sd=7;const r=()=>(sd=(sd*16807)%2147483647)/2147483647;
  for(let k=0;k<3;k++){g.fillStyle=cl[k];for(let i=0;i<12;i++){const cx=r()*w,cy=r()*h,rx=10+r()*26,ry=6+r()*16,rt=r()*3.14;for(const[ox,oy]of[[0,0],[-w,0],[w,0],[0,-h],[0,h]]){g.beginPath();g.ellipse(cx+ox,cy+oy,rx,ry,rt,0,6.283);g.fill()}}}
  for(let i=0;i<320;i++){g.fillStyle=`rgba(${r()<.5?200:35},${r()<.5?180:35},${r()<.5?150:30},${.05+r()*.13})`;g.fillRect(r()*w,r()*h,1+r()*3,1+r()*2)}
  const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'rgba(0,0,0,0)');gr.addColorStop(1,'rgba(45,32,15,.3)');g.fillStyle=gr;g.fillRect(0,0,w,h)});
 return new THREE.MeshStandardMaterial({map:tx,roughness:kind==='plastic'?.62:.8,roughnessMap:noiseTex,bumpMap:noiseTex,bumpScale:.35,metalness:kind==='plastic'?0:.2})});
// yon profil (z,y) bo'yicha ko'tarilgan plita (qiya zirh yon devori), qirralari faskali
const tkProf=(pts,th,bv,k)=>GEO('tkprof'+k,()=>{const s=new THREE.Shape(pts.map(([z,y])=>new THREE.Vector2(-z,y))),g=new THREE.ExtrudeGeometry(s,{depth:th,bevelEnabled:true,bevelThickness:bv,bevelSize:bv,bevelSegments:1,curveSegments:2});
 g.rotateY(Math.PI/2);g.translate(-th/2,0,0);const u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)/22,u.getY(i)/22);return g});
// tepadan ko'rinish (x,z) bo'yicha ko'tarilgan ko'pburchak (minora), qirralari faskali
const tkPoly=(pts,h,bv,k)=>GEO('tkpoly'+k,()=>{const s=new THREE.Shape(pts.map(([x,z])=>new THREE.Vector2(x,-z))),g=new THREE.ExtrudeGeometry(s,{depth:Math.max(.1,h-2*bv),bevelEnabled:true,bevelThickness:bv,bevelSize:bv,bevelSegments:1,curveSegments:2});
 g.rotateX(-Math.PI/2);g.translate(0,bv,0);const u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)/22,u.getY(i)/22);return g});
// (zA,yA)-(zB,yB) orasidagi qiya plita
const tkSlab=(w,t,zA,yA,zB,yB,mat)=>{if(zB<zA){[zA,zB]=[zB,zA];[yA,yB]=[yB,yA]}const dz=zB-zA,dy=yB-yA,m=box(w,t,Math.hypot(dz,dy)||.1,mat,0,(yA+yB)/2,(zA+zB)/2);m.rotation.x=-Math.atan2(dy,dz);return m};
const tkAx=m=>{m.rotation.z=Math.PI/2;return m};   // silindrni x o'qi bo'ylab yotqizish
const tkZ=m=>{m.rotation.x=Math.PI/2;return m};     // silindrni z o'qi bo'ylab yotqizish
const tkDecal=(txt,col)=>MAT('tkdec'+txt+col,()=>new THREE.MeshStandardMaterial({map:ctex('tkdec'+txt+col,128,64,(g,w,h)=>{g.fillStyle=col;if(txt==='*'){g.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,r=i%2?12:30;g.lineTo(w/2+Math.cos(a)*r,h/2+Math.sin(a)*r)}g.closePath();g.fill()}
 else{g.font='bold 46px sans-serif';g.textAlign='center';g.fillText(txt,w/2,h*.74)}}),transparent:true,roughness:.85,metalness:0,polygonOffset:true,polygonOffsetFactor:-3,depthWrite:false}));
T.build=(B,D,ctx)=>{const p=B.p,c=B.col,X=!!window.XRAY,L=p.hull.len/10,Wh=p.hull.wid/10,Hh=p.hull.h/10,tw=p.track.w/10,rs=D.rs*100,yc=rs+.3,xs=Wh/2+tw/2+.25,hy=rs*.7,top=hy+Hh,PI=Math.PI,zs=-L/2+rs;
 const kind=p.hull.mat==='plastic'?'plastic':'metal';
 const hm=X?MAT('xth'+c.hull,()=>new THREE.MeshPhysicalMaterial({color:c.hull,transparent:true,opacity:.22,depthWrite:false})):tkCamo(c.hull,kind),tm=X?hm:tkCamo(c.turret,kind);
 const dark=mMetal('#2b2e2c',.55),steel=mMetal('#8b9097',.38),rub=mRubber('#171717'),blk=mPlastic('#121212',.5),wm=mPaint(c.wheels,'matte'),acc=mPaint(c.accent,'matte'),glass=mGlass(),lamp=mGlow('#fff2b8'),red=mGlow('#ff2a1a');
 const rr=rs*.82,ax=tkAx,mkAx=(x0,x1,y,z,r=.28)=>ax(cyl(r,r,Math.abs(x1-x0),dark,(x0+x1)/2,y,z,10));
 // ===== KORPUS: tub + qiya zirh plitalari =====
 {const g=new THREE.Group(),t=.4,H=Hh,zl=v=>v*L,
   prof=[[-.47,.42],[-.40,0],[.44,0],[.47,.3],[.47,.5],[.40,1],[-.28,1]].map(([z,y])=>[zl(z),y*H]);
  g.add(tagP(box(Wh-.5,.35,L*.84,dark,0,hy+.17,L*.02),'Korpus tubi (zirhli taglik)',1));
  for(const s of[-1,1])g.add(tagP(mesh(tkProf(prof,t,.12,`${L.toFixed(1)},${H.toFixed(1)}`),hm,s*(Wh/2-t/2),hy,0),'Yon zirh devori (qiya profilli)',2));
  const sl=new THREE.Group();
  sl.add(tkSlab(Wh-.3,t,zl(-.47),hy+H*.42,zl(-.28),hy+H,hm));sl.add(tkSlab(Wh-.3,t,zl(-.40),hy,zl(-.47),hy+H*.42,hm));
  sl.add(tkSlab(Wh-.3,t,zl(.44),hy,zl(.47),hy+H*.3,hm));sl.add(tkSlab(Wh-.3,t,zl(.47),hy+H*.3,zl(.47),hy+H*.5,hm));sl.add(tkSlab(Wh-.3,t,zl(.47),hy+H*.5,zl(.40),hy+H,hm));
  g.add(tagP(sl,'Old (glacis) va orqa qiya zirh plitalari',3));
  const dt=new THREE.Group();   // chok (payvand), faralar, tortish ilgaklari, orqa chiroqlar
  dt.add(box(Wh-.3,.12,.16,dark,0,hy+H+.02,zl(-.28)));dt.add(box(Wh-.3,.12,.16,dark,0,hy+H*.42,zl(-.47)-.02));
  for(const s of[-1,1]){const fx=s*Wh*.37,fz=zl(-.29)-.1;dt.add(box(1,.75,.9,dark,fx,hy+H+.3,fz));dt.add(tkZ(cyl(.27,.27,.12,lamp,fx,hy+H+.3,fz-.48,14)));
   const eye=new THREE.Mesh(GEO('tkeye',()=>new THREE.TorusGeometry(.38,.1,8,14)),dark);eye.position.set(s*Wh*.33,hy+H*.22,zl(-.47)-.2);eye.castShadow=true;dt.add(eye);
   dt.add(box(.3,.7,.5,dark,s*Wh*.33,hy+H*.22,zl(-.47)-.05));
   dt.add(box(.8,.5,.2,red,s*Wh*.4,hy+H*.4,zl(.47)+.2));dt.add(cyl(.28,.28,.5,dark,s*Wh*.18,hy+H*.18,zl(.47)+.35,10))}
  dt.add(cyl(.3,.3,.8,steel,0,hy+H*.18,zl(.47)+.4,12));
  g.add(tagP(dt,'Faralar, payvand choklari va tortish ilgaklari',4));
  for(const sx of[-1,1])g.add(tagP(box(.4,Hh*.15,L*.9,mMetal('#555',.5),sx*(Wh/2+.2),yc,0),"G'ildirak o'qlari tayanchi",5));ctx.add('hull',g,[0,0,0])}
 // ===== MOTORLAR: qobiq, orqa qopqoq, val, kronshteyn, simlar =====
 const gy=Math.max(yc,hy+.4+Hh*.225);
 const mot=s=>{const g=new THREE.Group(),r=p.motor.d/20,l=p.motor.len/10,mx=s*(Wh/2-2.6-l/2);
  g.add(tagP(ax(cyl(r,r,l,mMetal('#c4c9cf',.25),mx,gy,zs,28)),'Motor korpusi (magnitlar va yakor ichida)',1));
  g.add(tagP(ax(cyl(r*1.012,r*1.012,l*.36,mPaint('#222','matte'),mx,gy,zs,28)),"Motor yorlig'i",1));
  g.add(tagP(ax(cyl(r*.8,r*.86,.35,mPlastic('#1c1c1c',.5),mx-s*(l/2+.18),gy,zs,20)),"Cho'tka qopqog'i",2));
  g.add(tagP(ax(cyl(r*.2,r*.2,.7,steel,mx+s*(l/2+.35),gy,zs,10)),'Motor vali',3));
  for(const k of[-1,1])g.add(tagP(box(.12,.12,.45,mGold(),mx-s*(l/2+.4),gy+k*r*.5,zs),'Kavsharlash kontaktlari',2));
  g.add(tagP(box(.3,r*1.6,r*2.2,dark,mx+s*(l/2-.3),gy-r*.55,zs),'Motor kronshteyni',4));
  g.add(tagP(wireMesh([[mx-s*(l/2+.5),gy+r*.5,zs],[s*Wh*.2,hy+Hh*.5,-L*.1],[s*Wh*.1,hy+Hh*.45,L*.05]],s<0?'#e53935':'#222',.1),'Simlar',5));return g};
 ctx.add('motL',mot(-1),[-4,4,0]);ctx.add('motR',mot(1),[4,4,0]);
 // ===== REDUKTORLAR: korpus, tishli g'ildiraklar, vintlar, chiqish vali =====
 {const g=new THREE.Group(),gm0=p.gear.mat==='metal',gmat=gm0?mMetal('#8d939b',.3):mPlastic('#2b2b2b',.5);
  for(const s of[-1,1]){const gx=s*(Wh/2-1.4);g.add(tagP(box(2.2,Hh*.45,3,gmat,gx,gy,zs),'Reduktor korpusi',1));
   const gr=new THREE.Mesh(gearGeo(30,.5,4),gm0?mMetal('#b0b6bf',.3):mPlastic('#ddd',.4));gr.rotation.y=PI/2;gr.position.set(s*(Wh/2-.25),gy,zs);g.add(tagP(gr,"Tishli g'ildiraklar",2));
   const g2=new THREE.Mesh(gearGeo(12,.5,4),gm0?mMetal('#d0d4d9',.3):mPlastic('#f2f2f2',.4));g2.rotation.y=PI/2;g2.position.set(s*(Wh/2-.25),gy+1,zs-.6);g.add(tagP(g2,"Tishli g'ildiraklar",2));
   g.add(tagP(ax(cyl(.28,.28,Math.abs(xs-gx),steel,(xs+gx)/2,yc,zs,14)),"Chiqish vali (yetakchi g'ildirakka)",3));
   for(const[a,b]of[[1,1],[1,-1],[-1,1],[-1,-1]])g.add(tagP(ax(cyl(.1,.1,.1,mMetal('#aaa',.3),gx+s*1.12,gy+a*Hh*.17,zs+b*1.2,8)),'Vintlar',4))}ctx.add('gear',g,[0,5,-4])}
 // ===== YURISH QISMI: yetakchi (tishli), yo'naltiruvchi, tayanch va qaytaruvchi g'ildiraklar =====
 {const g=new THREE.Group(),n=+p.track.n,pl=p.track.pitch/10,rp=rs*.88,zt=clamp(Math.round(2*PI*rp/pl),8,24),mod=20*rp/zt,rid=rs-.05,rr2=rs*.28;
  const wheel=(R,wd,ox,dr,y,z,x)=>{const w=new THREE.Group();for(const k of[-1,1]){w.add(ax(cyl(R,R,wd,rub,k*ox,0,0,28)));w.add(ax(cyl(R*dr,R*dr,wd*1.08,wm,k*(ox+wd*.04),0,0,24)));w.add(ax(cyl(R*.26,R*.3,wd*.4,steel,k*(ox+wd*.5),0,0,12)));
    for(let i=0;i<5;i++){const a=i/5*PI*2;w.add(ax(cyl(.07,.07,.1,dark,k*(ox+wd*.56),Math.cos(a)*R*.5,Math.sin(a)*R*.5,6)))}}w.position.set(x,y,z);w.userData.spin=true;return w};
  for(const s of[-1,1]){const x=s*xs,sp=new THREE.Group();
   for(const k of[-1,1]){const gr=new THREE.Mesh(gearGeo(zt,mod,tw*1.2),mMetal('#3d3f42',.45));gr.rotation.y=PI/2;gr.position.x=k*tw*.27;sp.add(gr)}
   sp.add(ax(cyl(rp*.78,rp*.78,tw*.6,mMetal('#35373a',.5),0,0,0,24)));sp.add(ax(cyl(rp*.4,rp*.4,.35,steel,s*tw*.45,0,0,16)));
   for(let i=0;i<6;i++){const a=i/6*PI*2;sp.add(ax(cyl(.11,.11,.14,mMetal('#aaa',.3),s*tw*.48,Math.cos(a)*rp*.62,Math.sin(a)*rp*.62,6)))}
   sp.position.set(x,yc,zs);sp.userData.spin=true;g.add(tagP(sp,"Yetakchi g'ildirak (tishli)",1));
   g.add(tagP(wheel(rid,tw*.28,tw*.2,.8,yc,L/2-rs,x),"Yo'naltiruvchi g'ildirak (taranglovchi)",2));
   const ar=new THREE.Group();ar.add(mkAx(s*Wh/2,x-s*tw*.4,yc,L/2-rs));ar.add(box(.4,rs*.6,rs*1.2,dark,s*(Wh/2+.2),yc,L/2-rs));
   for(let i=0;i<n;i++){const z=-L/2+rs*1.9+i*(L-rs*3.8)/Math.max(1,n-1),y=.34+rr;g.add(tagP(wheel(rr,tw*.3,tw*.2,.74,y,z,x),"Tayanch g'ildiraklar",3));
    ar.add(mkAx(s*Wh/2,x-s*tw*.4,y,z));ar.add(box(.4,rr*.5,rr*1.1,dark,s*(Wh/2+.2),y,z))}
   for(const z of[-L*.15,L*.15]){const y=yc+rs-.03-rr2;g.add(tagP(wheel(rr2,tw*.3,tw*.14,.7,y,z,x),'Qaytaruvchi roliklar',4));ar.add(mkAx(s*Wh/2,x-s*tw*.3,y,z,.2))}
   g.add(tagP(ar,"Balansir o'qlari va kronshteynlar",5))}ctx.add('wheels',g,[0,-3,0])}
 // ===== GUSENITSALAR: zvenolar (plita + tish + protektor + barmoq) =====
 const trk=s=>{const g=new THREE.Group(),pth=trackPath(L,rs+.15,yc),pl=p.track.pitch/10,n=Math.max(12,Math.round(pth.P/pl)),lp=pth.P/n,tk=p.track.mat,th=.3;
  const pm=tk==='metal'?mMetal(c.track,.45):tk==='plastic'?mPlastic(c.track,.55):mRubber(c.track);
  const defs=[[GEO(`tkp${tw},${lp}`,()=>new THREE.BoxGeometry(tw*.94,th,lp*.84)),pm,0,0,'Gusenitsa zvenolari',1],
   [GEO(`tkh${tw},${lp}`,()=>new THREE.BoxGeometry(tw*.1,.45,lp*.5)),pm,0,.3,"Yo'naltiruvchi tishlar",2],
   [GEO(`tkc${tw},${lp},${tk}`,()=>new THREE.BoxGeometry(tw*.9,.13,tk==='rubber'?lp*.3:lp*.42)),pm,0,-.2,'Protektor (grunt qirralari)',3]];
  if(tk!=='rubber')defs.push([GEO(`tkn${tw}`,()=>{const q=new THREE.CylinderGeometry(.09,.09,tw*.98,6);q.rotateZ(PI/2);return q}),mMetal('#8a8f94',.4),lp*.5,0,'Zveno barmoqlari',4]);
  const mx=new THREE.Matrix4(),lm=new THREE.Matrix4(),q=new THREE.Quaternion(),col=new THREE.Color();
  defs.forEach(([ge,ma,dz,dy,nm,o])=>{const im=new THREE.InstancedMesh(ge,ma,n);let sd=13;const r=()=>(sd=(sd*16807)%2147483647)/2147483647;
   for(let i=0;i<n;i++){const[z,y,a]=pth.at(i/n*pth.P);q.setFromAxisAngle(new V3(1,0,0),-a);mx.compose(new V3(s*xs,y,z),q,new V3(1,1,1));lm.makeTranslation(0,dy,dz);mx.multiply(lm);im.setMatrixAt(i,mx);
    const v=.78+r()*.34,w=r()>.9;col.setRGB(v,v*(w?.72:1),v*(w?.55:1));im.setColorAt(i,col)}
   im.instanceMatrix.needsUpdate=true;im.castShadow=true;im.receiveShadow=true;im.frustumCulled=false;g.add(tagP(im,nm,o));if(o===1)g.userData.track=im});return g};
 ctx.add('trackL',trk(-1),[-6,0,0]);ctx.add('trackR',trk(1),[6,0,0]);
 // ===== MINORA: qirrali quyma korpus, mantelet, stvol, lyuklar, ko'rish asboblari, antenna =====
 {const g=new THREE.Group();if(p.turret.on){const tr=new THREE.Group();tr.position.set(0,top+.3,L*.02);tr.userData.turret=true;
   const w=Wh*.66,l=L*.36,tH=Math.max(Hh*.42,2.2),by=.25,roofY=by+tH,bs=Math.min(.4,tH*.14),br=clamp(Wh*.028,.3,.7),bl=p.turret.barrel/10,gy0=by+tH*.5;
   const body=new THREE.Group();
   body.add(mesh(tkPoly([[-.3*w,-.5*l],[.3*w,-.5*l],[.5*w,-.3*l],[.5*w,.22*l],[.4*w,.5*l],[-.4*w,.5*l],[-.5*w,.22*l],[-.5*w,-.3*l]],tH,bs,`${w.toFixed(2)},${l.toFixed(2)},${tH.toFixed(2)}`),tm,0,by,0));
   body.add(rbox(w*.72,tH*.72,l*.2,.4,tm,0,by+tH*.36,l*.5+l*.08));
   tr.add(tagP(body,'Minora korpusi (quyma, qirrali zirh)',1));
   tr.add(tagP(cyl(Math.min(w,l)*.46,Math.min(w,l)*.47,.4,dark,0,.1,0,32),'Minora halqasi (pogon)',1));
   const mg=new THREE.Group();mg.add(rbox(w*.44,tH*.78,1.5,.35,tm,0,gy0,-.5*l-.55));
   mg.add(tkZ(cyl(br*1.8,br*1.6,.7,rub,0,gy0,-.5*l-1.2,18)));mg.add(tkZ(cyl(.12,.12,2,dark,w*.14,gy0-tH*.1,-.5*l-1.3,8)));
   tr.add(tagP(mg,'Stvol niqobi (mantlet)',2));
   const bg=new THREE.Group(),z0=-.5*l-1.5,bm=mMetal('#2f3330',.5),cz=(a,b,r0,r1,m)=>bg.add(tkZ(cyl(r0,r1,Math.abs(b-a),m||bm,0,gy0,(a+b)/2,20)));
   cz(z0,z0-bl,br,br*.8);if(bl>9)cz(z0-.4,z0-bl*.34,br*1.35,br*1.35);cz(z0-bl*.58,z0-bl*.58-.8,br*1.4,br*1.4);cz(z0-bl+.1,z0-bl-1,br*1.25,br*1.15,mMetal('#26292a',.45));
   bg.add(tkZ(cyl(br*.5,br*.5,.04,mPlastic('#000',.8),0,gy0,z0-bl-1,12)));
   for(const k of[.3,.6])cz(z0-bl-k,z0-bl-k-.12,br*1.38,br*1.38);
   tr.add(tagP(bg,"Stvol, issiqlik g'ilofi va tumshuq tormozi",3));
   const hg=new THREE.Group(),cr=Math.min(w*.14,1.5),cx0=w*.2,cz0=l*.14;hg.add(cyl(cr,cr*1.05,.7,dark,cx0,roofY+.35,cz0,20));
   for(let i=0;i<8;i++){const a=i/8*PI*2,v=box(.45,.25,.1,glass,cx0+Math.sin(a)*cr*1.03,roofY+.55,cz0+Math.cos(a)*cr*1.03);v.rotation.y=a;hg.add(v)}
   hg.add(cyl(cr*.86,cr*.86,.16,tm,cx0,roofY+.78,cz0,20));hg.add(box(.5,.14,.2,dark,cx0,roofY+.92,cz0));
   hg.add(box(.22,.22,1.5,dark,cx0-cr*.3,roofY+1.05,cz0-cr-.7));hg.add(tkZ(cyl(.07,.07,1.3,dark,cx0-cr*.3,roofY+1.05,cz0-cr-1.9,8)));hg.add(box(.5,.4,.45,acc,cx0-cr*.3-.45,roofY+.85,cz0-cr-.3));
   const lr=Math.min(w*.1,1.1),lx=-w*.2,lz=l*.2;hg.add(cyl(lr,lr,.2,dark,lx,roofY+.1,lz,20));hg.add(cyl(lr*.9,lr*.9,.14,tm,lx,roofY+.24,lz,20));hg.add(box(lr*.9,.12,.16,dark,lx,roofY+.36,lz));
   hg.add(box(w*.12,.7,.9,dark,-w*.18,roofY+.35,-l*.28));hg.add(tkZ(cyl(.26,.26,.06,glass,-w*.18,roofY+.38,-l*.28-.47,14)));
   tr.add(tagP(hg,"Lyuklar, kupola va ko'rish asboblari",4));
   const sm=new THREE.Group();for(const s of[-1,1])for(let i=0;i<3;i++){const t=cyl(.17,.17,.8,dark,s*(w*.5+bs+.2),by+tH*.62,-l*.2+(i-1)*.45,8);t.rotation.z=s*.55;sm.add(t)}
   tr.add(tagP(sm,'Tutun otuvchilar',5));
   const nm=String(1+((L*7)|0)%9)+String(1+((Wh*5)|0)%9),dm=tkDecal(nm,'#e8e4d4');for(const s of[-1,1]){const d=new THREE.Mesh(GEO('tkdp',()=>new THREE.PlaneGeometry(1,.5)),dm);d.scale.set(l*.36,l*.18,1);d.rotation.y=s*PI/2;d.position.set(s*(w*.5+bs+.03),by+tH*.5,-.04*l);tr.add(tagP(d,'Minora raqami',6))}
   const an=new THREE.Group();an.add(cyl(.28,.34,.5,blk,-w*.32,roofY+.25,l*.38,10));an.add(cyl(.03,.07,Hh*.9,mPlastic('#111'),-w*.32,roofY+Hh*.45+.4,l*.38,6));
   tr.add(tagP(an,'Antenna',7));
   if(p.turret.cam){const cm=mkCamera(19,'#111',false);cm.scale.setScalar(.7);cm.position.set(0,roofY+.7,-l*.3);tr.add(tagP(cm,'FPV kamera',8))}g.add(tr)}
  else{const bx=new THREE.Group();bx.add(rbox(Wh*.5,Hh*.2,L*.3,.4,tm,0,top+.4+Hh*.1,0));
   for(const s of[-1,1]){bx.add(box(.25,Hh*.1,L*.3,dark,s*Wh*.26,top+.4+Hh*.1,0));bx.add(box(.5,.4,.3,lamp,s*Wh*.2,top+.4+Hh*.2+.15,-L*.15))}g.add(tagP(bx,'Asboblar qutisi (yuk moduli)',1));
   const ms=new THREE.Group();ms.add(cyl(.28,.34,Hh*.5,dark,Wh*.15,top+.4+Hh*.45,L*.08,10));ms.add(cyl(.03,.07,Hh*.9,mPlastic('#111'),-Wh*.15,top+.4+Hh*.65,L*.1,6));g.add(tagP(ms,'Signal machtalari',2));
   if(p.turret.cam){const cm=mkCamera(19,'#111',false);cm.position.set(0,top+.4+Hh*.2+.7,-L*.05);g.add(tagP(cm,'FPV kamera',3))}}
  ctx.add('turret',g,[0,8,0])}
 if(p.turret.on){const s=mkServo('std','#263238');s.scale.setScalar(.8);s.position.set(Wh*.15,top-1.5,L*.02);ctx.add('tsv',s,[0,-4,0])}
 // ===== ESC va QABUL QILGICH =====
 {const g=new THREE.Group(),ex=-Wh*.2,ez=L*.15;g.add(rbox(3.5,1.2,4.5,.3,mPlastic('#1e1e1e',.4),ex,hy+1,ez));g.add(box(3.2,.3,4,mMetal('#9aa3ad',.3),ex,hy+1.75,ez));
  for(let i=-2;i<=2;i++)g.add(box(3,.35,.1,mMetal('#aab2bb',.3),ex,hy+1.95,ez+i*.7));g.add(sph(.12,mGlow('#4caf50'),ex+1.3,hy+1.7,ez-1.8));
  g.add(wireMesh([[ex-1.6,hy+1,ez],[ex-3,hy+.7,ez-.5],[-Wh*.3,hy+.5,ez-1.2]],'#e53935',.1));g.add(wireMesh([[ex+1.6,hy+1,ez],[ex+2.4,hy+.8,ez-1],[ex+3,hy+.5,ez-2]],'#222',.1));ctx.add('esc',g,[-4,4,0])}
 ctx.add('rx',(()=>{const g=new THREE.Group(),rx=Wh*.25,rz=L*.25;g.add(rbox(2.2,1,3,.3,mPlastic('#202020',.4),rx,hy+.9,rz));g.add(box(1.8,.12,2.4,mPaint('#2a5d9f','satin'),rx,hy+1.43,rz));g.add(sph(.1,mGlow('#ff5722'),rx+.7,hy+1.5,rz+1.1));
  for(let i=0;i<3;i++)g.add(box(.18,.4,.12,mGold(),rx-.6+i*.6,hy+1.1,rz-1.55));g.add(cyl(.05,.05,5,mPlastic('#111'),rx,hy+3.5,rz,6));return g})(),[4,4,0]);
 {const b=mkBattery(p.bat.cells,p.bat.mah,p.bat.chem==='lipo'?'lipo':'life','#1b5e20',[`${p.bat.cells}S ${p.bat.mah}`,'','']);b.position.set(0,hy+.3,L*.05);const d=b.userData.dims,k=Math.min(1,Wh*.85/d.w,L*.5/d.l);if(k<1)b.scale.setScalar(k);ctx.add('bat',b,[0,6,0])}
 // ===== QOPQOQ: motor bo'limi to'shamasi, qanotlar (fender), yon ekranlar, lyuklar, belgilar =====
 {const g=new THREE.Group(),ft=yc+rs+.15+.175+.3,dg=new THREE.Group();
  dg.add(box(Wh-.3,.3,L*.68,hm,0,top+.15,L*.06));dg.add(box(Wh*.62,.1,L*.2,dark,0,top+.34,L*.27));
  for(let i=-2;i<=2;i++)dg.add(box(Wh*.58,.14,.14,mMetal('#3a3d3b',.5),0,top+.43,L*.27+i*L*.035));
  const hr=Math.min(Wh*.1,1.5);dg.add(cyl(hr,hr*1.05,.45,dark,-Wh*.22,top+.52,-L*.17,18));dg.add(cyl(hr*.86,hr*.86,.14,hm,-Wh*.22,top+.8,-L*.17,18));
  for(let i=-1;i<=1;i++)dg.add(box(.45,.28,.16,glass,-Wh*.22+i*.55,top+.58,-L*.17-hr-.1));
  g.add(tagP(dg,"Yuqori qopqoq, motor bo'limi panjarasi va haydovchi lyugi",1));
  const fg=new THREE.Group(),fw=tw+.5;
  for(const s of[-1,1]){const fx=s*(Wh/2+fw/2);fg.add(box(fw,.25,L*.8,hm,fx,ft,0));fg.add(tkSlab(fw,.25,-L*.4,ft,-L*.47,ft-.8,hm).translateX(fx));fg.add(tkSlab(fw,.25,L*.4,ft,L*.46,ft-.7,hm).translateX(fx));
   for(let i=0;i<5;i++)fg.add(box(.18,1.1,L*.14,hm,s*(Wh/2+fw-.1),ft-.6,-L*.34+i*L*.17));fg.add(box(.25,.45,L*.8,dark,s*(Wh/2+fw),ft+.1,0))}
  g.add(tagP(fg,'Qanotlar (fender) va yon zirh ekranlari',2));
  const sg=new THREE.Group();for(const sx of[-1,1]){sg.add(box(tw*.7,.9,L*.2,acc,sx*(Wh/2+tw*.5+.15),ft+.58,L*.27));sg.add(box(tw*.35,.9,.5,mPaint('#4b4f3a','matte'),sx*(Wh/2+tw*.5+.15),ft+.58,-L*.2));sg.add(box(.14,.1,L*.2,steel,sx*(Wh/2+tw*.3),ft+.2,-L*.05))}
  g.add(tagP(sg,'Asbob-uskuna qutilari',3));
  const st=new THREE.Mesh(GEO('tkdp2',()=>new THREE.PlaneGeometry(1,.5)),tkDecal('*',c.accent));st.scale.set(Wh*.3,Wh*.3,1);st.rotation.x=-PI/2;st.position.set(Wh*.18,top+.31,-L*.05);g.add(tagP(st,'Belgi',4));
  const eg=new THREE.Group();for(const s of[-1,1]){eg.add(cyl(.33,.37,1,mMetal('#5a4b40',.5),s*Wh*.3,top+.8,L*.36,10));eg.add(cyl(.22,.22,.04,mPlastic('#000',.8),s*Wh*.3,top+1.31,L*.36,10))}g.add(tagP(eg,'Chiqarish quvurlari',5));
  ctx.add('lid',g,[0,10,0])}};
T.bom=(B,D)=>{const p=B.p;return[['thull',`Korpus ${p.hull.len}×${p.hull.wid}×${p.hull.h} mm`,{plastic:'ABS plastik',alu:'Alyuminiy',steel:"Po'lat"}[p.hull.mat],1,D.wHull],['brushed',`Motor ${p.motor.d}×${p.motor.len} mm, ${p.motor.kv} rpm/V`,`~${fmt(D.Pm)} W`,2,D.wMot/2],
 ['gear',`Reduktor ${p.gear.ratio}:1`,p.gear.mat==='metal'?'Metall tishlilar':'Plastik tishlilar',2,D.wGear/2],['roadwheel',`Tayanch g'ildiraklar`,`${p.track.n} ta × 2 tomon + yetakchi va yo'naltiruvchi`,1,D.wWheels],['tracks',`Gusenitsa ${p.track.w} mm, qadam ${p.track.pitch} mm`,{rubber:'Rezina',plastic:'Plastik zvenolar',metal:'Metall zvenolar'}[p.track.mat],2,D.wTrack/2],
 ...(p.turret.on?[['turret',`Minora, stvol ${p.turret.barrel} mm`,p.turret.cam?'FPV kamera bilan':'',1,D.wTur],['servo','Minora servosi (360°)','',1,40]]:[]),['esc',`Ikki kanalli ESC ${p.esc.a}A`,p.esc.mix?'Ichki aralashtirish':'',1,30],['rx',`Qabul qilgich ${p.rx.ch} kanal`,'',1,10],['battery',`Batareya ${p.bat.cells}S ${p.bat.mah}mAh`,'',1,D.wBat],['plate','Yuqori qopqoq + vintlar','',1,20]]};
// ---------- sinov ----------
T.startTitle='Sinov haydashga tayyor';T.startNote="Tank maydonda. <b>W/S</b> — oldinga/orqaga, <b>A/D</b> — burilish (joyida ham), <b>Q/E</b> — minorani burish.";
T.linkMsg=()=>"ESC gaz kabeli CH2 ga ulanmagan — tank yurmaydi.";T.armMsg=()=>"W/S — yurish, A/D — burilish, Q/E — minora";
T.simInit=(S,B,WC,ex)=>{S.pos.set(-10,0,42);S.yaw=Math.PI;S.vL=0;S.vR=0;S.revL=!!ex.revL;S.revR=!!ex.revR;S.steerOk=WC.works.escsig2;S.turOk=B.p.turret.on&&WC.works.tsv;S.tur=null;S.wls=[];
 S.model.traverse(o=>{if(o.userData.turret)S.tur=o;if(o.userData.spin)S.wls.push(o)})};
T.simTick=(S,dt,I,{g,soc})=>{const D=S.D,B=S.B,p=B.p,sag=.85+.15*soc;let f=0,t=0;
 if(S.armed&&soc>0){f=clamp((I.thrUp||KEYS.ArrowUp?1:0)-(I.thrDn||KEYS.ArrowDown?1:0)+(-STK.l.y),-1,1);t=clamp((KEYS.KeyA||KEYS.ArrowLeft?1:0)-(KEYS.KeyD||KEYS.ArrowRight?1:0)+(-STK.r.x),-1,1);if(!S.steerOk){if(t&&!S.sMsg){S.sMsg=1;S.status="Burilish kabeli (CH1) ulanmagan — tank burilmaydi."}t=0}}
 let cL=clamp(f-t*(D.LB>2?.25:.8),-1,1),cR=clamp(f+t*(D.LB>2?.25:.8),-1,1);if(S.revL)cL=-cL;if(S.revR)cR=-cR;
 if(S.armed&&(S.revL||S.revR)&&(cL||cR)&&!S.rMsg){S.rMsg=1;S.status=`${S.revL&&S.revR?'Ikkala':S.revL?'Chap':"O'ng"} gusenitsa teskari yurmoqda — motor simlarini almashtiring.`}
 const vmax=D.v*sag,tc=Math.min(1,dt/.35);S.vL+=(cL*vmax-S.vL)*tc;S.vR+=(cR*vmax-S.vR)*tc;
 const v=(S.vL+S.vR)/2,w=(S.vR-S.vL)/D.track*.75;S.yaw+=w*dt;const dir=new V3(-Math.sin(S.yaw),0,-Math.cos(S.yaw));S.vel.copy(dir).multiplyScalar(v);S.pos.addScaledVector(S.vel,dt);S.pos.y=0;
 S.pitch=clamp(-(S.vL+S.vR-(S.pv||0))*.6,-.05,.05);S.pv=S.vL+S.vR;S.roll=Math.sin(S.t*9)*.004*Math.abs(v)/Math.max(.1,vmax);
 if(S.tur){const q=(KEYS.KeyQ?1:0)-(KEYS.KeyE?1:0);if(q&&!S.turOk&&!S.qMsg){S.qMsg=1;S.status="Minora servosi ulanmagan (CH4)."}if(S.turOk)S.tur.rotation.y+=q*dt*.8}
 const R=D.rs;for(const o of S.wls){const side=o.position.x<0?S.vL:S.vR;o.rotation.x-=side*dt/R}
 const I_A=S.armed?D.Iavg+D.Ist*.25*(Math.abs(cL)+Math.abs(cR)):.1;S.amp=I_A;S.used+=I_A*dt/3.6*(window.SIM_FAST||1);S.volt=D.V*sag;if(soc<=0&&S.armed){S.armed=false;S.status='Batareya tugadi.'}
 humSet(S.armed&&(Math.abs(S.vL)+Math.abs(S.vR))>.01,Math.min(1,(Math.abs(cL)+Math.abs(cR))/2)*.7)};
regType(T);
})();
