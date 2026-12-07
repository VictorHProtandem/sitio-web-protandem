/* Ficha de proyecto y explorador de cimentaciones. Lógica heredada de 03_web/src/index.html. */
(function(){
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const MAIL='contacto@protandem.mx',WA='525564484618';
/* Controles reutilizables */
function radios(box,name,items,val,cb){
  box.innerHTML=items.map((o,i)=>`<label class="opt${o.swatch?' swatch':''}"><input type="radio" name="${name}" id="${name}-${i}" value="${o.v}"${o.v===val?' checked':''}><span>${o.swatch?`<i style="background:${o.swatch}"></i>`:''}<span style="display:block;padding:0;border:0;background:none;color:inherit">${o.t}${o.d?`<small>${o.d}</small>`:''}</span></span></label>`).join('');
  box.addEventListener('change',e=>cb(e.target.value));
}
function fixInner(box){box.querySelectorAll('.opt>span>span').forEach(s=>{s.style.height='auto';});}
function sendLinks(prefix,subject,getText){
  const mail=$(prefix+'Mail'),wa=$(prefix+'Wa');
  const refresh=()=>{const t=getText();mail.href=`mailto:${MAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(t)}`;wa.href=`https://wa.me/${WA}?text=${encodeURIComponent(t)}`;};
  const valid=()=>{
    const n=$(prefix+'Name').value.trim(),c=$(prefix+'Contact').value.trim();
    const ok=$(prefix+'Ok');
    const msg=!n?'Escribe tu nombre para saber a quién responder.':!c?'Déjanos un teléfono o un correo para responderte.':(ok&&!ok.checked)?'Marca la casilla del aviso de privacidad para poder enviar tus datos.':'';
    $(prefix+'Err').textContent=msg;
    if(msg){(!n?$(prefix+'Name'):!c?$(prefix+'Contact'):ok).focus();return false;}
    return true;
  };
  [mail,wa].forEach(a=>{
    a.addEventListener('pointerdown',refresh);a.addEventListener('focus',refresh);
    a.addEventListener('click',e=>{
      refresh();
      if(!valid()){e.preventDefault();$(prefix+'Status').textContent='';return;}
      $(prefix+'Status').textContent=a===mail?'Se abrió tu correo con el mensaje listo. Revísalo y pulsa enviar.':'Se abrió WhatsApp con el mensaje listo. Revísalo y pulsa enviar.';
    });
  });
  $(prefix+'Copy').addEventListener('click',()=>{
    const t=getText();
    (navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(()=>{$(prefix+'Status').textContent='Copiado. Pégalo en un correo a '+MAIL+'.';}).catch(()=>{$(prefix+'Status').textContent='No se pudo copiar. Escríbenos a '+MAIL+'.';});
  });
  refresh();
  return refresh;
}
/* Ficha de proyecto */
const SVC={
  topo:'Topografía y fotogrametría con dron',ems:'Estudio de mecánica de suelos',cim:'Diseño de cimentación',exc:'Excavación, taludes y sostenimiento',
  est:'Diseño estructural',ise:'Interacción suelo-estructura',hid:'Estudio hidrológico y drenaje',ins:'Instalaciones y coordinación BIM',
  val:'Ingeniería de valor y reingeniería',cos:'Costos, catálogo y programa de obra',obr:'Ejecución de obra llave en mano',sup:'Supervisión técnica en sitio',dic:'Dictamen o geotecnia forense'
};
const TYPES=[{v:'edificio',t:'Edificio vertical'},{v:'vivienda',t:'Desarrollo habitacional'},{v:'comercial',t:'Comercial u oficinas'},{v:'nave',t:'Nave industrial'},{v:'infra',t:'Puente o infraestructura'},{v:'otro',t:'Otro'}];
const STAGES=[{v:'idea',t:'Idea o factibilidad',d:'Aún sin diseño'},{v:'ante',t:'Anteproyecto',d:'Ya hay arquitectura o concepto'},{v:'ejec',t:'Proyecto ejecutivo listo',d:'Quiero revisarlo u optimizarlo'},{v:'obra',t:'En obra',d:'Ya se está construyendo'}];
const NEXT={idea:'Siguiente paso: visita técnica al sitio para definir la campaña de exploración.',ante:'Siguiente paso: mesa técnica para revisar la arquitectura y las alternativas de cimentación.',ejec:'Siguiente paso: revisión de tus planos y memorias para detectar oportunidades de optimización.',obra:'Siguiente paso: visita a la obra para revisar lo ejecutado y definir la supervisión.'};
const P={type:'edificio',stage:'ante',ov:{}};
function num(id){return Math.max(0,+$(id).value||0);}
function suggest(){
  const s=new Set(),t=P.type,lv=num('pLevels'),b=num('pBase'),v=t==='edificio'||t==='vivienda'||t==='comercial'||t==='otro';
  if(P.stage==='idea')['topo','ems','cos'].forEach(k=>s.add(k));
  if(P.stage==='ante')['topo','ems','cim','est','cos'].forEach(k=>s.add(k));
  if(P.stage==='ejec')['val','cos','obr'].forEach(k=>s.add(k));
  if(P.stage==='obra')['sup','dic'].forEach(k=>s.add(k));
  if(P.stage==='idea'||P.stage==='ante'){
    if(v&&lv>=6)s.add('ise');
    if(t==='vivienda'||t==='edificio'||t==='comercial')s.add('ins');
    if(t==='vivienda'||t==='infra')s.add('hid');
    if(t==='infra'){s.add('exc');s.add('ise');s.delete('ins');}
    if(t==='nave'){s.add('cim');s.add('est');}
  }
  if(v&&b>0&&P.stage!=='obra'&&P.stage!=='ejec')s.add('exc');
  return s;
}
function renderBrief(){
  const s=suggest(),keys=Object.keys(SVC);
  const on=k=>P.ov[k]!==undefined?P.ov[k]:s.has(k);
  const ordered=keys.filter(k=>s.has(k)).concat(keys.filter(k=>!s.has(k)));
  $('pSvc').innerHTML=ordered.map(k=>`<label><input type="checkbox" id="svc-${k}" data-k="${k}"${on(k)?' checked':''}><span>${SVC[k]}</span>${s.has(k)?'<span class="tagS">Sugerido</span>':'<span></span>'}</label>`).join('');
  const typ=TYPES.find(x=>x.v===P.type).t,st=STAGES.find(x=>x.v===P.stage).t,infra=P.type==='infra';
  document.querySelectorAll('[data-vertical]').forEach(e=>{e.hidden=infra;});
  const size=[num('pArea')?num('pArea').toLocaleString('es-MX')+' m² de construcción':'',!infra&&num('pLevels')?num('pLevels')+' niveles':'',!infra&&num('pBase')?num('pBase')+' sótanos':''].filter(Boolean).join(', ');
  $('pSum').textContent=`${typ} · ${st}${size?' · '+size:''}${$('pLoc').value.trim()?' · '+$('pLoc').value.trim():''}`;
  $('pNext').textContent=NEXT[P.stage];
  refreshBrief&&refreshBrief();
}
function briefText(){
  const typ=TYPES.find(x=>x.v===P.type).t,st=STAGES.find(x=>x.v===P.stage).t,infra=P.type==='infra';
  const svc=[...document.querySelectorAll('#pSvc input:checked')].map(i=>'- '+SVC[i.dataset.k]).join('\n')||'- Por definir';
  return ['Hola, Protándem. Quiero revisar este proyecto:','',`Tipo de obra: ${typ}`,`Etapa: ${st}`,`Ubicación: ${$('pLoc').value.trim()||'Por definir'}`,`Construcción: ${num('pArea')||'?'} m²`,`Predio: ${num('pLand')||'?'} m²`].concat(infra?[]:[`Niveles: ${num('pLevels')}`,`Sótanos: ${num('pBase')}`]).concat(['','Alcance de interés:',svc]).concat($('pNote').value.trim()?['','Notas: '+$('pNote').value.trim()]:[]).concat(['',`Nombre: ${$('pName').value.trim()}`,`Empresa: ${$('pCo').value.trim()||'-'}`,`Contacto: ${$('pContact').value.trim()}`]).join('\n');
}
let refreshBrief=null;
radios($('pType'),'ptype',TYPES,P.type,v=>{P.type=v;renderBrief();});
radios($('pStage'),'pstage',STAGES,P.stage,v=>{P.stage=v;renderBrief();});
$('briefForm').addEventListener('input',e=>{if(e.target.type!=='radio')renderBrief();});
$('briefForm').addEventListener('submit',e=>e.preventDefault());
$('pSvc').addEventListener('change',e=>{P.ov[e.target.dataset.k]=e.target.checked;refreshBrief();});
['pName','pCo','pContact'].forEach(i=>$(i).addEventListener('input',()=>refreshBrief()));
refreshBrief=sendLinks('p','Proyecto para Protándem Ingeniería',briefText);
['pType','pStage'].forEach(i=>fixInner($(i)));
renderBrief();
/* Explorador */
const SOIL={relleno:['--soil-fill','pFill'],costra:['--soil-crust','pCrust'],arcilla:['--soil-clay','pClay'],arena:['--soil-sand','pSand'],toba:['--soil-tuff','pTuff'],prof:['--soil-deep','pSand'],roca:['--soil-rock','pRock']};
const ZONES={
  lomas:{name:'Lomas',Ts:.3,naf:null,strata:[[0,1.5,'Relleno','relleno',8],[1.5,22,'Toba limoarenosa compacta','toba',48],[22,60,'Roca andesítica','roca',60]]},
  trans:{name:'Transición',Ts:.8,naf:4,strata:[[0,2,'Relleno','relleno',6],[2,7,'Limo arenoso','costra',14],[7,16,'Arcilla blanda','arcilla',5],[16,32,'Arena limosa compacta','arena',42],[32,60,'Toba','toba',58]]},
  lac:{name:'Lacustre',Ts:2,naf:2,strata:[[0,2,'Relleno','relleno',6],[2,5,'Costra seca','costra',10],[5,32,'Serie arcillosa superior','arcilla',3],[32,36,'Capa dura','arena',50],[36,48,'Serie arcillosa inferior','arcilla',9],[48,60,'Depósitos profundos','prof',55]]}
};
function found(z,n){
  if(z==='lomas'){
    const r='Rellenos no controlados y posibles cavidades de antiguas minas.';
    if(n<=5)return{name:'Zapatas aisladas',kind:'zap',df:1.5,note:r};
    if(n<=14)return{name:'Zapatas corridas',kind:'zap',df:3,note:r};
    return{name:'Losa con sótanos',kind:'cajon',df:8,note:'Estabilidad del corte en toba y fracturamiento de la roca.'};
  }
  if(z==='trans'){
    const r='Espesor variable de arcilla y asentamientos diferenciales dentro del predio.';
    if(n<=4)return{name:'Losa de cimentación',kind:'losa',df:1.5,note:r};
    if(n<=10)return{name:'Cajón de cimentación',kind:'cajon',df:4,note:r};
    return{name:'Cajón con pilas de punta',kind:'cajon',df:6,tip:18,pw:6,note:'Apoyo en la arena compacta y contraste de rigidez con la arcilla superior.'};
  }
  if(n<=3)return{name:'Losa de cimentación',kind:'losa',df:1.2,note:'Hundimiento regional y compresibilidad alta de la arcilla.'};
  if(n<=8)return{name:'Cajón compensado',kind:'cajon',df:4,note:'Equilibrio entre el peso del edificio y el suelo excavado, y expansión del fondo durante la excavación.'};
  if(n<=16)return{name:'Cajón con pilotes de fricción',kind:'cajon',df:5,tip:26,pw:3,note:'Hundimiento regional y capacidad en condición sísmica.'};
  return{name:'Cajón con pilotes de punta',kind:'cajon',df:7,tip:33,pw:3,note:'Fricción negativa por hundimiento regional y posible emersión aparente del edificio.'};
}
function drawSec(svg,zone,levels){
  const z=ZONES[zone],s=4,W=640,x0=46,xEnd=486,cx=186,above=82,below=60,pad=10;
  const yG=pad+above*s,Y=d=>yG+d*s,H=yG+below*s+8,bw=30*s,bL=cx-bw/2,bh=levels*3.2*s,cols=[0,1,2,3,4,5].map(i=>bL+i*bw/5),f=found(zone,levels);
  let t='';
  z.strata.forEach(a=>{const y=Y(a[0]),h=(a[1]-a[0])*s;t+=`<rect x="${x0}" y="${y}" width="${xEnd-x0}" height="${h}" style="fill:var(${SOIL[a[3]][0]})"/><rect x="${x0}" y="${y}" width="${xEnd-x0}" height="${h}" fill="url(#${SOIL[a[3]][1]})"/><line x1="${x0}" x2="${xEnd}" y1="${y}" y2="${y}" style="stroke:var(--slate-dark);stroke-width:.7"/>`;});
  if(z.naf){const y=Y(z.naf);t+=`<line x1="${x0}" x2="${xEnd}" y1="${y}" y2="${y}" style="stroke:var(--water);stroke-width:1.2;stroke-dasharray:6 4"/><path d="M${xEnd-58} ${y-8}h10l-5 8z" style="fill:var(--water)"/><text class="w" x="${xEnd-44}" y="${y-3}">NAF</text>`;}
  const yD=Y(f.df),A='var(--bronze-dark)';
  if(f.tip){(f.pw>=5?cols:cols.concat(cols.slice(0,5).map(c=>c+bw/10))).forEach(x=>{t+=`<line x1="${x}" x2="${x}" y1="${yD}" y2="${Y(f.tip)}" style="stroke:${A};stroke-width:${f.pw}"/>`;});}
  if(f.kind==='cajon'||f.kind==='losa'){
    t+=`<rect x="${bL-2}" y="${yG}" width="${bw+4}" height="${yD-yG}" style="fill:var(--white);stroke:${A};stroke-width:2"/><rect x="${bL-2}" y="${yD-3}" width="${bw+4}" height="3" style="fill:${A}"/>`;
    if(f.df>=4)for(let d=3.2;d<f.df-.5;d+=3.2)t+=`<line x1="${bL}" x2="${bL+bw}" y1="${Y(d)}" y2="${Y(d)}" style="stroke:var(--slate-dark);stroke-width:.6"/>`;
  }else cols.forEach(x=>{t+=`<line x1="${x}" x2="${x}" y1="${yG}" y2="${yD}" style="stroke:${A};stroke-width:2"/><rect x="${x-5.6}" y="${yD-1.8}" width="11.2" height="3.6" style="fill:${A}"/>`;});
  t+=`<rect x="${bL}" y="${yG-bh}" width="${bw}" height="${bh}" style="fill:var(--white)"/>`;
  for(let i=1;i<=levels;i++){const y=yG-i*12.8;t+=`<line x1="${bL}" x2="${bL+bw}" y1="${y}" y2="${y}" style="stroke:var(--slate-dark);stroke-width:${i===levels?1.6:.8}"/>`;}
  cols.forEach(x=>{t+=`<line x1="${x}" x2="${x}" y1="${yG}" y2="${yG-bh}" style="stroke:var(--slate-dark);stroke-width:1.3"/>`;});
  t+=`<text class="b" x="${bL+bw+10}" y="${yG-bh+11}">${levels} niveles</text><text x="${bL+bw+10}" y="${yG-bh+25}">${(levels*3.2).toFixed(1)} m</text>`;
  t+=`<line x1="${x0}" x2="${xEnd}" y1="${yG}" y2="${yG}" style="stroke:var(--slate-dark);stroke-width:2"/>`;
  const xR=x0-10;t+=`<line x1="${xR}" x2="${xR}" y1="${Y(0)-80*s}" y2="${Y(below)}" style="stroke:var(--slate-dark)"/>`;
  for(let d=-80;d<=below;d+=10){if(d<0&&d%20)continue;const y=Y(d);t+=`<line x1="${xR-4}" x2="${xR+4}" y1="${y}" y2="${y}" style="stroke:var(--slate-dark)"/><text class="bare" x="${xR-7}" y="${y+3.5}" text-anchor="end">${d===0?'±0':d<0?'+'+(-d):'−'+d}</text>`;}
  const lx=bL+bw+12;z.strata.forEach(a=>{const y=a[3]==='relleno'?yG-5:Y((a[0]+a[1])/2)+3.5;t+=`<text x="${lx}" y="${y}">${a[2]}</text>`;});
  if(f.tip)t+=`<text class="ac" x="${bL}" y="${Y(f.tip)+13}">Punta a −${f.tip} m</text>`;
  t+=`<text class="ac" x="${f.tip?bL-6:bL}" y="${Y(f.df)+(f.tip?-4:14)}" text-anchor="${f.tip?'end':'start'}">Df ${f.df} m</text>`;
  const a0=xEnd+22,a1=W-10,X=n=>a0+(a1-a0)*Math.min(n,60)/60;
  t+=`<text class="b bare" x="${a0}" y="${yG-34}">N-SPT</text><text class="bare" x="${a0}" y="${yG-20}">golpes / 30 cm</text>`;
  [0,20,40,60].forEach(n=>{t+=`<line x1="${X(n)}" x2="${X(n)}" y1="${yG}" y2="${Y(below)}" style="stroke:var(--border)"/><text class="bare" x="${X(n)}" y="${yG-5}" text-anchor="middle">${n}</text>`;});
  const pts=[];for(let d=.75;d<below;d+=1.5){const a=z.strata.find(q=>d>=q[0]&&d<q[1]),n=Math.max(1,Math.min(60,a[4]*(1+Math.sin(d*2.3)*.18+Math.cos(d*.9)*.1)));pts.push(X(n).toFixed(1)+','+Y(d).toFixed(1));}
  t+=`<polyline points="${pts.join(' ')}" fill="none" style="stroke:var(--bronze-dark);stroke-width:1.8;stroke-linejoin:round"/><line x1="${a0}" x2="${a1}" y1="${yG}" y2="${yG}" style="stroke:var(--slate-dark)"/>`;
  svg.setAttribute('viewBox',`0 0 ${W} ${H}`);svg.innerHTML=t;
}
function ex(){
  const zone=document.querySelector('input[name=zone]:checked').value,n=+$('lv').value,z=ZONES[zone],f=found(zone,n);
  $('lvOut').textContent=n;drawSec($('exSvg'),zone,n);
  $('exSvg').setAttribute('aria-label',`Corte a escala: edificio de ${n} niveles en zona ${z.name}, con ${f.name.toLowerCase()}.`);
  $('rFound').textContent=f.name;$('rNote').textContent=f.note;
  const T=.1*n,r=T/z.Ts,st=r>=.8&&r<=1.2?['bad','Cerca de resonancia']:r>=.6&&r<=1.4?['warn','Revisar amplificación']:['ok','Periodos separados'];
  $('rPer').innerHTML=`<span class="chip ${st[0]}">${st[1]}</span><small>Edificio T ≈ ${T.toFixed(1)} s, suelo Ts ≈ ${z.Ts.toFixed(1)} s, relación ${r.toFixed(2)}</small>`;
  const dep=Math.min(60,Math.ceil(Math.max((f.tip||0)+10,f.df+15)/5)*5);
  const how=zone==='lomas'?'Sondeos mixtos con SPT':zone==='trans'?'Sondeos mixtos con SPT y presiómetro':'SPT y muestreo inalterado';
  $('rExp').innerHTML=`${how}, a unos ${dep} m<small>El número de sondeos depende del predio y las colindancias.</small>`;
}
document.querySelectorAll('input[name=zone]').forEach(i=>i.addEventListener('change',ex));
$('lv').addEventListener('input',ex);ex();
})();
