/* Comportamiento común del sitio: menús, apariciones, inclinación 3D, galería y contacto. */
(function(){
  var d=document,raiz=d.documentElement,$=function(s,c){return (c||d).querySelector(s);},$$=function(s,c){return Array.prototype.slice.call((c||d).querySelectorAll(s));};
  var quieto=matchMedia('(prefers-reduced-motion: reduce)').matches;
  raiz.classList.add('js');

  /* Cabecera: sólida al desplazar, menú móvil y submenús */
  var top=$('.top'),hamb=$('.hamb'),subir=$('.subir');
  function alDesplazar(){var y=scrollY;top.classList.toggle('solida',y>24);if(subir)subir.classList.toggle('on',y>900);}
  alDesplazar();addEventListener('scroll',alDesplazar,{passive:true});
  if(subir)subir.addEventListener('click',function(){scrollTo({top:0,behavior:quieto?'auto':'smooth'});});
  function cerrarSubs(salvo){$$('.nav button[aria-expanded=true]').forEach(function(b){if(b!==salvo)b.setAttribute('aria-expanded','false');});}
  function menu(abrir){top.classList.toggle('abierta',abrir);hamb.setAttribute('aria-expanded',abrir);hamb.setAttribute('aria-label',abrir?'Cerrar menú':'Abrir menú');d.body.style.overflow=abrir?'hidden':'';if(!abrir)cerrarSubs();}
  hamb.addEventListener('click',function(){menu(hamb.getAttribute('aria-expanded')!=='true');});
  $$('.nav button[aria-expanded]').forEach(function(b){
    b.addEventListener('click',function(e){e.stopPropagation();var ab=b.getAttribute('aria-expanded')==='true';cerrarSubs(b);b.setAttribute('aria-expanded',!ab);});
  });
  d.addEventListener('click',function(e){if(!e.target.closest('.nav'))cerrarSubs();});
  d.addEventListener('keydown',function(e){if(e.key==='Escape'){cerrarSubs();if(top.classList.contains('abierta')){menu(false);hamb.focus();}}});
  $$('.nav a').forEach(function(a){a.addEventListener('click',function(){menu(false);});});
  matchMedia('(min-width:1081px)').addEventListener('change',function(){menu(false);});

  /* Aparición al desplazar */
  var ver=$$('.ver');
  if('IntersectionObserver' in window&&!quieto){
    var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('visto');io.unobserve(e.target);}});},{rootMargin:'0px 0px -8% 0px',threshold:.08});
    ver.forEach(function(el){io.observe(el);});
  }else ver.forEach(function(el){el.classList.add('visto');});

  /* Inclinación 3D de tarjetas (solo con puntero fino) */
  if(!quieto&&matchMedia('(hover:hover) and (pointer:fine)').matches){
    $$('.tilt').forEach(function(el){
      el.addEventListener('pointermove',function(e){var r=el.getBoundingClientRect();el.style.setProperty('--ry',((e.clientX-r.left)/r.width-.5)*7+'deg');el.style.setProperty('--rx',(.5-(e.clientY-r.top)/r.height)*6+'deg');});
      el.addEventListener('pointerleave',function(){el.style.setProperty('--ry','0deg');el.style.setProperty('--rx','0deg');});
    });
  }

  /* Subnavegación de servicios: resalta el área visible */
  var sn=$$('.subnav a');
  if(sn.length&&'IntersectionObserver' in window){
    var io2=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting)sn.forEach(function(a){var on=a.getAttribute('href')==='#'+e.target.id;a.classList.toggle('activa',on);});});},{rootMargin:'-35% 0px -55% 0px'});
    sn.forEach(function(a){var s=d.getElementById(a.getAttribute('href').slice(1));if(s)io2.observe(s);});
  }

  /* Galería: filtros y visor */
  var gal=$('.galeria');
  if(gal){
    var items=$$('li',gal),luz=$('dialog.luz'),img=$('img',luz),pie=$('.pie span',luz),act=0;
    $$('.filtros button').forEach(function(b){
      b.addEventListener('click',function(){
        $$('.filtros button').forEach(function(x){x.setAttribute('aria-pressed',x===b);});
        items.forEach(function(li){li.hidden=b.dataset.cat!=='todo'&&li.dataset.cat!==b.dataset.cat;});
      });
    });
    var visibles=function(){return items.filter(function(li){return !li.hidden;});};
    function mostrar(n){var v=visibles();act=(n+v.length)%v.length;var b=$('button',v[act]);img.src=b.dataset.src;img.alt=b.dataset.alt;pie.textContent=b.dataset.pie+' · '+(act+1)+' de '+v.length;}
    items.forEach(function(li){$('button',li).addEventListener('click',function(){mostrar(visibles().indexOf(li));if(luz.showModal)luz.showModal();});});
    $('[data-luz=ant]',luz).addEventListener('click',function(){mostrar(act-1);});
    $('[data-luz=sig]',luz).addEventListener('click',function(){mostrar(act+1);});
    $('[data-luz=cerrar]',luz).addEventListener('click',function(){luz.close();});
    luz.addEventListener('click',function(e){if(e.target===luz)luz.close();});
    luz.addEventListener('keydown',function(e){if(e.key==='ArrowLeft')mostrar(act-1);if(e.key==='ArrowRight')mostrar(act+1);});
  }

  /* Contacto: arma el mensaje y lo abre en el correo o en WhatsApp del visitante; el sitio no guarda nada */
  var fc=$('#fContacto');
  if(fc){
    var v=function(id){return d.getElementById(id).value.trim();},err=$('#cErr'),est=$('#cEstado');
    function texto(){return ['Hola, Protándem.','',v('cMsg'),'','Nombre: '+v('cNombre'),'Empresa: '+(v('cEmpresa')||'-'),'Contacto: '+v('cContacto')].join('\n');}
    function valido(){
      var m=!v('cNombre')?['cNombre','Escribe tu nombre para saber a quién responder.']:!v('cContacto')?['cContacto','Déjanos un teléfono o un correo para responderte.']:!v('cMsg')?['cMsg','Cuéntanos brevemente qué necesitas.']:!d.getElementById('cOk').checked?['cOk','Marca la casilla del aviso de privacidad para poder enviar tus datos.']:null;
      err.textContent=m?m[1]:'';if(m)d.getElementById(m[0]).focus();return !m;
    }
    fc.addEventListener('submit',function(e){e.preventDefault();});
    $('#cMail').addEventListener('click',function(){if(!valido())return;location.href='mailto:'+fc.dataset.mail+'?subject='+encodeURIComponent('Contacto desde protandem.mx')+'&body='+encodeURIComponent(texto());est.textContent='Se abrió tu correo con el mensaje listo. Revísalo y pulsa enviar.';});
    $('#cWa').addEventListener('click',function(){if(!valido())return;open('https://wa.me/'+fc.dataset.wa+'?text='+encodeURIComponent(texto()),'_blank','noopener');est.textContent='Se abrió WhatsApp con el mensaje listo. Revísalo y pulsa enviar.';});
  }
})();
