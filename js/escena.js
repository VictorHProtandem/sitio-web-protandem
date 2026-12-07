/* Escena 3D de la portada: una estructura que se levanta sobre sus pilas y los estratos del subsuelo.
   Canvas 2D con proyección en perspectiva propia: sin dependencias ni WebGL. */
(function(){
  var c=document.getElementById('escena');
  if(!c||!c.getContext)return;
  var ctx=c.getContext('2d'),css=getComputedStyle(document.documentElement);
  var col=function(n,f){return (css.getPropertyValue(n)||f).trim();};
  var C={est:col('--bronze-light','#E2C9A6'),pil:col('--bronze','#C5A47E'),sue:col('--bronze-dark','#8C6D46'),ter:col('--on-dark-2','#A8AEB5')};
  var quieto=matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Geometría: x a lo ancho, y hacia arriba, z en profundidad. Unidad ≈ un entrepiso. */
  var NX=3,NZ=2,NF=6,B=1.55,S=[],nodos=[],rutas=[];
  var X=function(i){return (i-NX/2)*B;},Z=function(k){return (k-NZ/2)*B;};
  function seg(a,b,t,n){S.push({a:a,b:b,t:t,n:n});}
  var i,k,f;
  for(i=0;i<=NX;i++)for(k=0;k<=NZ;k++){
    seg([X(i),0,Z(k)],[X(i),-3.4,Z(k)],'pil',0);
    for(f=0;f<NF;f++)seg([X(i),f,Z(k)],[X(i),f+1,Z(k)],'est',f+1);
    rutas.push({x:X(i),z:Z(k),d:Math.random()});
  }
  for(f=0;f<=NF;f++){
    for(k=0;k<=NZ;k++)for(i=0;i<NX;i++)seg([X(i),f,Z(k)],[X(i+1),f,Z(k)],f?'est':'cim',f);
    for(i=0;i<=NX;i++)for(k=0;k<NZ;k++)seg([X(i),f,Z(k)],[X(i),f,Z(k+1)],f?'est':'cim',f);
    if(f)for(i=0;i<=NX;i++)for(k=0;k<=NZ;k++)nodos.push({p:[X(i),f,Z(k)],n:f});
  }
  /* Contraventeo en una crujía, como guiño al estructurista */
  for(f=0;f<NF;f++){seg([X(0),f,Z(0)],[X(1),f+1,Z(0)],'dia',f+1);seg([X(1),f,Z(0)],[X(0),f+1,Z(0)],'dia',f+1);}
  /* Terreno y estratos: curvas de nivel onduladas */
  var EX=5.2,EZ=3.6,capas=[0,-1.1,-2.2,-3.5];
  capas.forEach(function(y0,ci){
    var paso=ci?1.2:.9,x,z,h=function(x,z){return y0+(ci?.16*Math.sin(x*.9+ci*1.7)+.1*Math.cos(z*1.3+ci):0);};
    for(z=-EZ;z<=EZ+.01;z+=paso)for(x=-EX;x<EX-.01;x+=.65)seg([x,h(x,z),z],[x+.65,h(x+.65,z),z],ci?'sue':'ter',ci);
    for(x=-EX;x<=EX+.01;x+=ci?2.6:1.3)for(z=-EZ;z<EZ-.01;z+=.6)seg([x,h(x,z),z],[x,h(x,z+.6),z+.6],ci?'sue':'ter',ci);
  });

  var W=0,H=0,dpr=1,ang=-.62,incl=.2,mx=0,my=0,tmx=0,tmy=0,t0=0,visible=true,raf=0;
  function medir(){
    dpr=Math.min(devicePixelRatio||1,2);W=c.clientWidth;H=c.clientHeight;
    c.width=W*dpr;c.height=H*dpr;ctx.setTransform(dpr,0,0,dpr,0,0);
  }
  function proy(p,ca,sa,ci,si,cx,cy,esc){
    var x=p[0]*ca-p[2]*sa,z=p[0]*sa+p[2]*ca,y=p[1]-1.6;
    var y2=y*ci-z*si,z2=y*si+z*ci,d=17+z2,k=esc/d;
    return [cx+x*k,cy-y2*k,z2];
  }
  function cuadro(ms){
    if(!t0)t0=ms;
    var t=quieto?9:(ms-t0)/1000;
    mx+=(tmx-mx)*.05;my+=(tmy-my)*.05;
    var a=ang+(quieto?0:Math.sin(t*.16)*.5)+mx*.35,inc=incl+my*.12;
    var ca=Math.cos(a),sa=Math.sin(a),ci=Math.cos(inc),si=Math.sin(inc);
    var ancho=W>900,cx=ancho?W*.7:W*.5,cy=ancho?H*.6:H*.4,esc=Math.min(W*(ancho?.7:1.3),H*1.15);
    ctx.clearRect(0,0,W,H);ctx.lineCap='round';
    var prog=function(desde,dur){return Math.max(0,Math.min(1,(t-desde)/dur));};
    var pSuelo=prog(.1,1.2),pPila=prog(.7,1.1);
    for(var j=0;j<S.length;j++){
      var s=S[j],al,lw=1,g=1;
      if(s.t==='sue'){al=.3*pSuelo;ctx.strokeStyle=C.sue;}
      else if(s.t==='ter'){al=.13*pSuelo;ctx.strokeStyle=C.ter;}
      else if(s.t==='pil'){g=pPila;al=.85;lw=2.2;ctx.strokeStyle=C.pil;}
      else if(s.t==='cim'){al=.9*pPila;lw=1.8;ctx.strokeStyle=C.pil;}
      else{g=prog(1.5+s.n*.3,.5);al=s.t==='dia'?.32:.62;lw=s.t==='dia'?.8:1.3;ctx.strokeStyle=C.est;}
      if(al<=0||g<=0)continue;
      var A=s.a,Bp=g<1?[A[0]+(s.b[0]-A[0])*g,A[1]+(s.b[1]-A[1])*g,A[2]+(s.b[2]-A[2])*g]:s.b;
      var p=proy(A,ca,sa,ci,si,cx,cy,esc),q=proy(Bp,ca,sa,ci,si,cx,cy,esc);
      var prof=Math.max(.25,Math.min(1,1-(p[2]+q[2])/14));
      ctx.globalAlpha=al*prof;ctx.lineWidth=lw;
      ctx.beginPath();ctx.moveTo(p[0],p[1]);ctx.lineTo(q[0],q[1]);ctx.stroke();
    }
    ctx.fillStyle=C.est;
    for(j=0;j<nodos.length;j++){
      var gn=prog(1.5+nodos[j].n*.3,.5);if(gn<1)continue;
      var pn=proy(nodos[j].p,ca,sa,ci,si,cx,cy,esc);
      ctx.globalAlpha=.9*Math.max(.3,1-pn[2]/7);ctx.beginPath();ctx.arc(pn[0],pn[1],1.8,0,6.283);ctx.fill();
    }
    /* Bajada de cargas: de la azotea a la punta de la pila */
    if(prog(1.5+NF*.3,.5)>=1&&!quieto){
      for(j=0;j<rutas.length;j++){
        var r=rutas[j],u=(t*.22+r.d)%1,y=NF-u*(NF+3.4),pp=proy([r.x,y,r.z],ca,sa,ci,si,cx,cy,esc),fa=Math.sin(u*3.1416);
        ctx.globalAlpha=.16*fa;ctx.fillStyle=C.est;ctx.beginPath();ctx.arc(pp[0],pp[1],7,0,6.283);ctx.fill();
        ctx.globalAlpha=.95*fa;ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(pp[0],pp[1],1.9,0,6.283);ctx.fill();
      }
    }
    ctx.globalAlpha=1;
    if(!quieto&&visible)raf=requestAnimationFrame(cuadro);else raf=0;
  }
  function arrancar(){if(!raf)raf=requestAnimationFrame(cuadro);}
  medir();arrancar();
  addEventListener('resize',function(){medir();arrancar();});
  if(!quieto){
    addEventListener('pointermove',function(e){tmx=e.clientX/innerWidth-.5;tmy=e.clientY/innerHeight-.5;},{passive:true});
    if('IntersectionObserver' in window)new IntersectionObserver(function(en){visible=en[0].isIntersecting&&!document.hidden;if(visible)arrancar();}).observe(c);
    document.addEventListener('visibilitychange',function(){visible=!document.hidden;if(visible)arrancar();});
  }
})();
