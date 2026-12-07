/* Configurador de casa. Lógica heredada de 03_web/src/index.html. */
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
/* Configurador de casa */
function num(id){return Math.max(0,+$(id).value||0);}
const H={lot:'si',floors:2,beds:3,baths:3,cars:2,extras:new Set(['jardin','terraza']),style:'contemporaneo',facade:'blanco',step:0};
const EXTRAS=[{v:'jardin',t:'Jardín',a:0},{v:'terraza',t:'Terraza',a:10},{v:'estudio',t:'Estudio u oficina',a:12},{v:'lavado',t:'Cuarto de lavado',a:6},{v:'servicio',t:'Cuarto de servicio',a:12},{v:'tv',t:'Sala de TV',a:16},{v:'gym',t:'Gimnasio en casa',a:18},{v:'bodega',t:'Bodega',a:6},{v:'roof',t:'Roof garden',d:'Terraza en la azotea',a:0},{v:'alberca',t:'Alberca',a:0},{v:'solar',t:'Paneles solares',a:0},{v:'cisterna',t:'Captación de lluvia',a:0}];
const STYLES=[{v:'contemporaneo',t:'Contemporáneo',d:'Líneas limpias y volados',flat:1},{v:'minimalista',t:'Minimalista',d:'Formas simples y ventanales',flat:1},{v:'mexicano',t:'Mexicano',d:'Teja, arcos y calidez',flat:0},{v:'clasico',t:'Clásico',d:'Techo a dos aguas',flat:0}];
const FACADES=[{v:'blanco',t:'Aplanado blanco',swatch:'#F3F1EC'},{v:'piedra',t:'Piedra',swatch:'#B9AD9B'},{v:'madera',t:'Madera',swatch:'#A27B57'},{v:'concreto',t:'Concreto aparente',swatch:'#A6A9AB'}];
const STEPS=['Terreno','Espacios','Extras','Estilo','Enviar'];
const LOTS=[{v:'si',t:'Sí, ya lo tengo'},{v:'proceso',t:'Estoy por comprarlo'},{v:'no',t:'Todavía no'}];
function area(){
  let a=42+18+Math.max(0,H.beds-1)*12+H.baths*5+H.cars*15+(H.floors-1)*8;
  H.extras.forEach(k=>{a+=EXTRAS.find(e=>e.v===k).a;});
  return Math.round(a*1.15/5)*5;
}
function drawHouse(){
  const W=620,H0=400,gy=304,a=area(),fp=a/H.floors,w=Math.max(240,Math.min(410,150+fp*1.3)),fh=72,x=(W-w)/2,top=gy-H.floors*fh;
  const st=H.style,col=FACADES.find(f=>f.v===H.facade).swatch,ink='#121417',flat=st==='contemporaneo'||st==='minimalista',ex=k=>H.extras.has(k);
  const glass='#CFE0E6';let t='';
  // Terreno y cimentación
  t+=`<rect x="0" y="${gy}" width="${W}" height="${H0-gy}" fill="#A98A6B"/><rect x="0" y="${gy}" width="${W}" height="${H0-gy}" fill="url(#pClay)"/><rect x="0" y="${gy}" width="${W}" height="8" fill="${ex('jardin')?'#7C8F5E':'#C5A77C'}"/>`;
  t+=`<rect x="${x-8}" y="${gy}" width="${w+16}" height="16" fill="#2A2E35"/>`;
  for(let i=0;i<=4;i++){const px=x+i*w/4;t+=`<rect x="${px-5}" y="${gy+16}" width="10" height="20" fill="#2A2E35"/>`;}
  t+=`<text x="${W/2}" y="${gy+56}" text-anchor="middle" style="fill:#fff;paint-order:stroke;stroke:#5A4630;stroke-width:3px">La cimentación se define con el estudio de tu terreno</text>`;
  // Cuerpo
  t+=`<rect x="${x}" y="${top}" width="${w}" height="${gy-top}" fill="${col}" stroke="${ink}" stroke-width="1.5"/>`;
  if(H.facade==='piedra')for(let y=top+8;y<gy;y+=12)t+=`<line x1="${x}" x2="${x+w}" y1="${y}" y2="${y}" stroke="${ink}" stroke-opacity=".16"/>`;
  if(H.facade==='madera')for(let v=x+10;v<x+w;v+=11)t+=`<line x1="${v}" x2="${v}" y1="${top}" y2="${gy}" stroke="${ink}" stroke-opacity=".16"/>`;
  if(H.facade==='concreto')for(let v=x+w/6;v<x+w-1;v+=w/6)for(let y=top+fh/2;y<gy;y+=fh/2)t+=`<circle cx="${v}" cy="${y}" r="1.2" fill="${ink}" fill-opacity=".3"/>`;
  for(let i=1;i<H.floors;i++){const y=gy-i*fh;t+=`<line x1="${x}" x2="${x+w}" y1="${y}" y2="${y}" stroke="${ink}" stroke-opacity=".5"/>`;}
  // Cochera
  const garW=Math.min(H.cars,3)*40,garX=x+w-garW-10;
  if(H.cars>0){t+=`<rect x="${garX}" y="${gy-40}" width="${garW}" height="40" fill="#E2DED8" stroke="${ink}"/>`;for(let y=gy-32;y<gy;y+=8)t+=`<line x1="${garX}" x2="${garX+garW}" y1="${y}" y2="${y}" stroke="${ink}" stroke-opacity=".35"/>`;}
  // Puerta
  const dX=x+18,dW=st==='mexicano'?26:24;
  if(st==='mexicano')t+=`<path d="M${dX} ${gy}v-27a13 13 0 0 1 26 0v27z" fill="#6B4A2C" stroke="${ink}"/>`;
  else t+=`<rect x="${dX}" y="${gy-40}" width="${dW}" height="40" fill="#2A2E35"/><circle cx="${dX+18}" cy="${gy-20}" r="1.6" fill="#C5A47E"/>`;
  // Ventanas
  const win=(wx,wy,ww,wh)=>st==='mexicano'?`<path d="M${wx} ${wy+wh}v-${wh-ww/2}a${ww/2} ${ww/2} 0 0 1 ${ww} 0v${wh-ww/2}z" fill="${glass}" stroke="${ink}"/>`:`<rect x="${wx}" y="${wy}" width="${ww}" height="${wh}" fill="${glass}" stroke="${ink}"/>`+(st==='clasico'?`<path d="M${wx+ww/2} ${wy}v${wh}M${wx} ${wy+wh/2}h${ww}" stroke="${ink}" stroke-opacity=".6"/>`:'');
  const ww=st==='minimalista'?64:36;
  for(let f=0;f<H.floors;f++){
    const y=gy-(f+1)*fh+12,l=x+(f===0?54:14),r=x+w-(f===0&&H.cars>0?garW+18:14)-((H.floors>1&&f===H.floors-1&&ex('terraza'))?52:0),n=Math.max(1,Math.floor((r-l+10)/(ww+12)));
    if(r-l>ww)for(let i=0;i<n;i++){const gap=(r-l-n*ww)/Math.max(1,n);t+=win(l+gap/2+i*(ww+gap),y,ww,fh-26);}
  }
  // Terraza
  if(ex('terraza')){
    if(H.floors>1){const y=top+fh,tx=x+w-46;t+=`<rect x="${tx}" y="${y-50}" width="38" height="50" fill="${glass}" stroke="${ink}"/><path d="M${tx+19} ${y-50}v50" stroke="${ink}" stroke-opacity=".6"/><path d="M${x+w} ${y}h24" stroke="${ink}" stroke-width="4"/><path d="M${x+w+24} ${y}v-20M${x+w} ${y-20}h24M${x+w+8} ${y}v-20M${x+w+16} ${y}v-20" stroke="${ink}" stroke-width="1.3" fill="none"/>`;}
    else{const px=x-46;t+=`<path d="M${px} ${gy}v-44M${px} ${gy-44}h46M${px+15} ${gy-44}v5M${px+30} ${gy-44}v5" stroke="${ink}" stroke-width="2" fill="none"/>`;}
  }
  // Techo
  if(st==='contemporaneo')t+=`<rect x="${x-16}" y="${top-10}" width="${w+32}" height="10" fill="#2A2E35"/><rect x="${x-16}" y="${top-2}" width="${w+32}" height="2" fill="#C5A47E"/>`;
  if(st==='minimalista')t+=`<rect x="${x-2}" y="${top-6}" width="${w+4}" height="6" fill="#2A2E35"/>`;
  if(st==='clasico')t+=`<path d="M${x-14} ${top}L${x+w/2} ${top-50}L${x+w+14} ${top}z" fill="#2A2E35"/>`;
  if(st==='mexicano'){t+=`<path d="M${x-16} ${top}L${x+22} ${top-40}H${x+w-22}L${x+w+16} ${top}z" fill="#A9583A"/>`;for(let v=x+4;v<x+w;v+=12)t+=`<line x1="${v}" y1="${top}" x2="${v+6}" y2="${top-40}" stroke="#121417" stroke-opacity=".2"/>`;}
  if(ex('solar')){const sy=flat?top-16:top-30,sx=x+w/2-40;t+=`<g transform="${flat?'':`rotate(-4 ${sx} ${sy})`}"><rect x="${sx}" y="${sy}" width="80" height="7" fill="#1E3550" stroke="${ink}"/><path d="M${sx+20} ${sy}v7M${sx+40} ${sy}v7M${sx+60} ${sy}v7" stroke="#8FB0D0"/></g>`;}
  if(ex('roof')&&flat){const ry=top-10;t+=`<path d="M${x+6} ${ry}v-16M${x+6} ${ry-16}h60M${x+66} ${ry-16}v16" stroke="${ink}" stroke-width="1.5" fill="none"/>`;[x+w-70,x+w-48,x+w-26].forEach(c=>{t+=`<circle cx="${c}" cy="${ry-9}" r="8" fill="#7C8F5E"/>`;});}
  // Exterior
  const tree=(c,h,r)=>`<rect x="${c-2.5}" y="${gy-h}" width="5" height="${h}" fill="#6B4A2C"/><circle cx="${c}" cy="${gy-h-r*.5}" r="${r}" fill="#7C8F5E"/><circle cx="${c-r*.5}" cy="${gy-h+1}" r="${r*.6}" fill="#6E8253"/>`;
  if(ex('jardin')){t+=tree(Math.max(30,x-70),44,24);if(!ex('alberca'))t+=tree(Math.min(W-30,x+w+58),32,18);}
  if(ex('alberca')){const px=x+w+14,pw=Math.max(40,W-px-8);t+=`<rect x="${px}" y="${gy}" width="${pw}" height="12" fill="#6FB8D2" stroke="${ink}"/>`;}
  if(ex('cisterna'))t+=`<rect x="${x-34}" y="${gy+6}" width="24" height="16" fill="#8A9299" stroke="${ink}"/>`;
  // Persona para escala
  const pxs=x-18;t+=`<g fill="${ink}" fill-opacity=".72"><circle cx="${pxs}" cy="${gy-29}" r="3.4"/><rect x="${pxs-3.2}" y="${gy-25}" width="6.4" height="25" rx="2.5"/></g>`;
  $('houseSvg').setAttribute('viewBox',`0 0 ${W} ${H0}`);$('houseSvg').innerHTML=t;
  const sum=`Casa ${STYLES.find(s=>s.v===st).t.toLowerCase()} de ${H.floors} ${H.floors===1?'piso':'pisos'}, unos ${a} m², ${H.beds} recámaras y ${H.baths} baños.`;
  $('houseSvg').setAttribute('aria-label','Dibujo de tu casa. '+sum);
}
function plural(n,s,p){return n+' '+(n===1?s:p);}
function renderHouse(){
  drawHouse();
  const a=area();
  $('nArea').textContent=`${a} m²`;$('nFloors').textContent=H.floors;$('nRooms').textContent=`${H.beds} y ${H.baths}`;
  const ex=[...H.extras].map(k=>EXTRAS.find(e=>e.v===k).t);
  $('hChips').innerHTML=(H.cars?[plural(H.cars,'auto en cochera','autos en cochera')]:[]).concat(ex).map(x=>`<span class="pill">${esc(x)}</span>`).join('');
  const land=num('hLand'),fp=Math.round(a/H.floors),fit=$('hFit');
  fit.className='note';
  if(H.lot!=='si'){fit.textContent=`Para esta casa conviene buscar un terreno de ${Math.ceil(fp/.6/10)*10} m² o más. Te ayudamos a revisar opciones antes de comprar.`;}
  else if(!land){fit.textContent='Dinos cuánto mide tu terreno para revisar si tu casa cabe bien.';}
  else{
    const r=fp/land;
    if(r>.75&&H.floors<3){fit.className='note warn';fit.textContent=`Tu casa ocuparía cerca del ${Math.round(r*100)}% del terreno. Agregar un piso dejaría más espacio libre.`;}
    else if(r>.75){fit.className='note warn';fit.textContent=`Tu casa ocuparía cerca del ${Math.round(r*100)}% del terreno. Conviene revisar el tamaño contigo.`;}
    else fit.textContent=`Tu casa ocuparía cerca del ${Math.round(r*100)}% de tu terreno. Cada municipio fija cuánto se puede construir; nosotros lo revisamos.`;
  }
  $('hRoofNote').hidden=!(H.extras.has('roof')&&!STYLES.find(s=>s.v===H.style).flat);
  $('hLandBox').hidden=H.lot!=='si';
  $('hSummary').textContent=`${STYLES.find(s=>s.v===H.style).t}, ${FACADES.find(f=>f.v===H.facade).t.toLowerCase()}. ${plural(H.floors,'piso','pisos')}, ${plural(H.beds,'recámara','recámaras')}, ${plural(H.baths,'baño','baños')}, ${H.cars?plural(H.cars,'auto','autos'):'sin cochera'}. Unos ${a} m²${ex.length?'. Con: '+ex.join(', ').toLowerCase():''}.`;
  refreshHouse&&refreshHouse();
}
function houseText(){
  const lot=LOTS.find(l=>l.v===H.lot).t,ex=[...H.extras].map(k=>EXTRAS.find(e=>e.v===k).t);
  return ['Hola, Protándem. Quiero construir mi casa:','',`Terreno: ${lot}${H.lot==='si'&&num('hLand')?` (${num('hLand')} m²)`:''}`,`Ubicación: ${$('hLoc').value.trim()||'Por definir'}`,`Pisos: ${H.floors}`,`Recámaras: ${H.beds}`,`Baños: ${H.baths}`,`Cochera: ${H.cars} ${H.cars===1?'auto':'autos'}`,`Extras: ${ex.join(', ')||'Ninguno'}`,`Estilo: ${STYLES.find(s=>s.v===H.style).t}`,`Fachada: ${FACADES.find(f=>f.v===H.facade).t}`,`Construcción aproximada: ${area()} m²`,`Presupuesto: ${$('hBudget').value}`,`Para empezar: ${$('hWhen').value}`].concat($('hNote').value.trim()?['','Notas: '+$('hNote').value.trim()]:[]).concat(['',`Nombre: ${$('hName').value.trim()}`,`Contacto: ${$('hContact').value.trim()}`]).join('\n');
}
let refreshHouse=null;
radios($('hLot'),'hlot',LOTS,H.lot,v=>{H.lot=v;renderHouse();});
radios($('hFloors'),'hfloors',[{v:'1',t:'1 piso'},{v:'2',t:'2 pisos'},{v:'3',t:'3 pisos'}],String(H.floors),v=>{H.floors=+v;renderHouse();});
radios($('hStyle'),'hstyle',STYLES,H.style,v=>{H.style=v;renderHouse();});
radios($('hFacade'),'hfacade',FACADES,H.facade,v=>{H.facade=v;renderHouse();});
['hLot','hFloors','hStyle','hFacade'].forEach(i=>fixInner($(i)));
$('hExtras').innerHTML=EXTRAS.map(e=>`<label class="opt"><input type="checkbox" id="x-${e.v}" value="${e.v}"${H.extras.has(e.v)?' checked':''}><span>${e.t}${e.d?`<small>${e.d}</small>`:''}</span></label>`).join('');
$('hExtras').addEventListener('change',e=>{e.target.checked?H.extras.add(e.target.value):H.extras.delete(e.target.value);renderHouse();});
const COUNT=[['beds','Recámaras','',1,6],['baths','Baños','Cuenta los medios baños como uno',1,6],['cars','Autos en cochera','',0,4]];
$('hCounters').innerHTML=COUNT.map(c=>`<div class="counter"><div><b>${c[1]}</b>${c[2]?`<span class="help">${c[2]}</span>`:''}</div><div class="ctl" role="group" aria-label="${c[1]}"><button type="button" data-c="${c[0]}" data-d="-1" aria-label="Quitar ${c[1].toLowerCase()}">−</button><output id="c-${c[0]}">${H[c[0]]}</output><button type="button" data-c="${c[0]}" data-d="1" aria-label="Agregar ${c[1].toLowerCase()}">+</button></div></div>`).join('');
function syncCounters(){COUNT.forEach(c=>{$('c-'+c[0]).textContent=H[c[0]];document.querySelector(`[data-c=${c[0]}][data-d="-1"]`).disabled=H[c[0]]<=c[3];document.querySelector(`[data-c=${c[0]}][data-d="1"]`).disabled=H[c[0]]>=c[4];});}
$('hCounters').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const c=COUNT.find(x=>x[0]===b.dataset.c);H[c[0]]=Math.min(c[4],Math.max(c[3],H[c[0]]+ +b.dataset.d));syncCounters();renderHouse();});
syncCounters();
['hLoc','hLand','hName','hContact','hNote'].forEach(i=>$(i).addEventListener('input',renderHouse));
['hBudget','hWhen'].forEach(i=>$(i).addEventListener('change',()=>refreshHouse()));
function goStep(n,scroll){
  H.step=Math.max(0,Math.min(STEPS.length-1,n));
  document.querySelectorAll('[data-pane]').forEach(p=>{p.hidden=+p.dataset.pane!==H.step;});
  $('stepper').innerHTML=STEPS.map((s,i)=>`<button type="button" data-s="${i}" class="${i<H.step?'done':''}"${i===H.step?' aria-current="step"':''}>${i+1}. ${s}</button>`).join('');
  $('wBack').style.visibility=H.step===0?'hidden':'visible';
  $('wNext').hidden=H.step===STEPS.length-1;
  $('wNext').textContent=H.step===STEPS.length-2?'Ver mi resumen →':'Siguiente →';
  if(scroll){const w=document.querySelector('.wizard');if(w.getBoundingClientRect().top<70||matchMedia('(max-width:920px)').matches)w.scrollIntoView({block:'start'});}
}
$('stepper').addEventListener('click',e=>{const b=e.target.closest('button');if(b)goStep(+b.dataset.s,true);});
$('wNext').addEventListener('click',()=>goStep(H.step+1,true));
$('wBack').addEventListener('click',()=>goStep(H.step-1,true));
refreshHouse=sendLinks('h','Quiero construir mi casa',houseText);
goStep(0);renderHouse();
})();
