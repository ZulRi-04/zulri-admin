/* ZulRi Admin · Limpieza de fondo por foto (switch apagado por defecto) */
(function(){
'use strict';
var LIB='https://cdn.jsdelivr.net/npm/@imgly/background-removal@1.5.5/+esm';
var MAX=5,TARGETS=[800,1024,1400];
var lib=null,libLoading=null,passThrough=false,busy=false,aborted=false;
var session=null,styleDone=false;

function el(id){return document.getElementById(id);}
function ce(t,c){var n=document.createElement(t);if(c)n.className=c;return n;}
function fmtKB(b){return b<1024?b+' B':b<1048576?(b/1024).toFixed(0)+' KB':(b/1048576).toFixed(2)+' MB';}

function styles(){
  if(styleDone)return;styleDone=true;
  var s=ce('style');
  s.textContent=
'.bgc-ov{position:fixed;inset:0;z-index:9000;display:flex;align-items:center;justify-content:center;padding:16px;background:radial-gradient(120% 90% at 50% 0%,rgba(11,18,36,.86),rgba(4,7,14,.94));backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);animation:bgcFade .28s;font-family:-apple-system,BlinkMacSystemFont,"SF Pro Display","Segoe UI",Roboto,sans-serif}'+
'@keyframes bgcFade{from{opacity:0}}'+
'@keyframes bgcRise{from{opacity:0;transform:translateY(14px)}}'+
'@keyframes bgcSpin{to{transform:rotate(360deg)}}'+
'@keyframes bgcPulse{50%{opacity:.3}}'+
'.bgc-card{position:relative;width:100%;max-width:620px;max-height:92vh;display:flex;flex-direction:column;border-radius:24px;overflow:hidden;background:var(--surface,rgba(255,255,255,.06));border:1px solid var(--line-2,rgba(255,255,255,.16));box-shadow:0 30px 80px rgba(0,0,0,.5),inset 0 1px 0 rgba(255,255,255,.1);backdrop-filter:blur(24px) saturate(160%);-webkit-backdrop-filter:blur(24px) saturate(160%);animation:bgcRise .34s cubic-bezier(.2,.8,.25,1);color:var(--text,#eaf0ff)}'+
'.bgc-card::before{content:"";position:absolute;top:0;left:0;right:0;height:3px;background:linear-gradient(90deg,#2997ff,#00c9b7,#ff2d92)}'+
'.bgc-head{display:flex;align-items:center;gap:11px;padding:16px 16px 13px;border-bottom:1px solid var(--line,rgba(255,255,255,.12));flex:0 0 auto}'+
'.bgc-head .t{flex:1;min-width:0}'+
'.bgc-head strong{display:block;font-size:1rem;font-weight:700;letter-spacing:-.01em}'+
'.bgc-head span{display:block;font-size:.74rem;color:var(--soft,#a9b6d4);margin-top:2px}'+
'.bgc-x{width:34px;height:34px;min-width:34px;border-radius:50%;display:grid;place-items:center;padding:0;cursor:pointer;border:1px solid rgba(255,255,255,.34);background:rgba(255,255,255,.12);color:inherit;transition:background .2s,transform .2s}'+
'.bgc-x:hover{background:linear-gradient(140deg,#3aa0ff,#00c2b2);color:#fff;transform:scale(1.05)}'+
'.bgc-x svg{width:16px;height:16px}'+
'.bgc-cfg{display:flex;flex-wrap:wrap;gap:12px;align-items:center;padding:12px 16px;border-bottom:1px solid var(--line,rgba(255,255,255,.12));flex:0 0 auto}'+
'.bgc-cfg label{display:flex;align-items:center;gap:8px;font-size:.76rem;color:var(--soft,#a9b6d4);font-weight:600}'+
'.bgc-cfg select{padding:7px 10px;border-radius:10px;border:1px solid var(--line-2,rgba(255,255,255,.2));background:var(--surface-2,rgba(255,255,255,.05));color:inherit;font-family:inherit;font-size:.78rem;outline:none}'+
'.bgc-cfg input[type=range]{width:104px;accent-color:#2997ff}'+
'.bgc-cfg b{font-variant-numeric:tabular-nums;min-width:34px;font-size:.78rem}'+
'.bgc-list{flex:1;overflow-y:auto;-webkit-overflow-scrolling:touch;padding:14px 16px;display:flex;flex-direction:column;gap:11px;scrollbar-width:thin;scrollbar-color:#2997ff transparent}'+
'.bgc-list::-webkit-scrollbar{width:8px}'+
'.bgc-list::-webkit-scrollbar-track{background:rgba(255,255,255,.05);border-radius:20px}'+
'.bgc-list::-webkit-scrollbar-thumb{background:linear-gradient(180deg,#2997ff,#0047a3);border-radius:20px}'+
'.bgc-list::-webkit-scrollbar-thumb:hover{background:linear-gradient(180deg,#00c9b7,#ff2d92)}'+
'.bgc-item{display:flex;gap:12px;align-items:flex-start;padding:11px;border-radius:16px;border:1px solid var(--line,rgba(255,255,255,.12));background:var(--surface-2,rgba(255,255,255,.04));animation:bgcRise .34s both}'+
'.bgc-thumb{position:relative;width:92px;height:92px;min-width:92px;border-radius:12px;overflow:hidden;background-image:linear-gradient(45deg,rgba(140,160,190,.22) 25%,transparent 25%,transparent 75%,rgba(140,160,190,.22) 75%),linear-gradient(45deg,rgba(140,160,190,.22) 25%,transparent 25%,transparent 75%,rgba(140,160,190,.22) 75%);background-size:14px 14px;background-position:0 0,7px 7px;border:1px solid var(--line,rgba(255,255,255,.12))}'+
'.bgc-thumb img{width:100%;height:100%;object-fit:contain;display:block}'+
'.bgc-thumb .sp{position:absolute;inset:0;display:grid;place-items:center;background:rgba(4,8,18,.6)}'+
'.bgc-thumb .sp::after{content:"";width:26px;height:26px;border:3px solid rgba(255,255,255,.28);border-top-color:#fff;border-radius:50%;animation:bgcSpin .7s linear infinite}'+
'.bgc-meta{flex:1;min-width:0;display:flex;flex-direction:column;gap:7px}'+
'.bgc-nm{font-size:.8rem;font-weight:650;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'+
'.bgc-sub{font-size:.7rem;color:var(--muted,#7d8cab)}'+
'.bgc-sw{display:flex;align-items:center;gap:9px}'+
'.bgc-sw span{font-size:.78rem;font-weight:600}'+
'.bgc-t{position:relative;display:inline-block;width:42px;height:23px;flex:0 0 auto}'+
'.bgc-t input{opacity:0;width:0;height:0;position:absolute}'+
'.bgc-t i{position:absolute;cursor:pointer;inset:0;background:var(--line-2,rgba(255,255,255,.22));border-radius:23px;transition:.28s}'+
'.bgc-t i::before{content:"";position:absolute;height:17px;width:17px;left:3px;bottom:3px;background:#fff;border-radius:50%;transition:.28s;box-shadow:0 2px 5px rgba(0,0,0,.35)}'+
'.bgc-t input:checked + i{background:linear-gradient(90deg,#0a84ff,#00c9b7);box-shadow:0 0 14px rgba(0,201,183,.45)}'+
'.bgc-t input:checked + i::before{transform:translateX(19px)}'+
'.bgc-t input:disabled + i{opacity:.45;cursor:not-allowed}'+
'.bgc-st{display:inline-flex;align-items:center;gap:6px;font-size:.7rem;font-weight:650;padding:4px 9px;border-radius:980px;border:1px solid var(--line-2,rgba(255,255,255,.2));align-self:flex-start}'+
'.bgc-st u{width:6px;height:6px;border-radius:50%;background:currentColor;text-decoration:none}'+
'.bgc-st.idle{color:var(--muted,#7d8cab)}'+
'.bgc-st.work{color:#2997ff}.bgc-st.work u{animation:bgcPulse 1.1s ease-in-out infinite}'+
'.bgc-st.done{color:#00c46a;border-color:rgba(0,196,106,.4);background:rgba(0,196,106,.1)}'+
'.bgc-st.skip{color:var(--soft,#a9b6d4)}'+
'.bgc-st.err{color:#ff3b30;border-color:rgba(255,59,48,.4);background:rgba(255,59,48,.1)}'+
'.bgc-tabs{display:flex;gap:5px}'+
'.bgc-tab{padding:4px 10px;border-radius:980px;font-size:.68rem;font-weight:650;cursor:pointer;font-family:inherit;border:1px solid var(--line-2,rgba(255,255,255,.2));background:transparent;color:inherit;transition:all .2s}'+
'.bgc-tab.on{background:linear-gradient(96deg,#0a84ff,#00c9b7);color:#fff;border-color:transparent}'+
'.bgc-mini{padding:4px 10px;border-radius:980px;font-size:.68rem;font-weight:650;cursor:pointer;font-family:inherit;border:1px solid var(--line-2,rgba(255,255,255,.2));background:transparent;color:inherit}'+
'.bgc-mini:hover{border-color:#2997ff;color:#2997ff}'+
'.bgc-note{font-size:.72rem;line-height:1.45;color:#ffd7a1;background:rgba(255,159,10,.12);border:1px solid rgba(255,159,10,.34);border-radius:12px;padding:9px 11px}'+
'.bgc-bar{height:5px;border-radius:20px;background:var(--line,rgba(255,255,255,.14));overflow:hidden;margin:0 16px 10px}'+
'.bgc-bar i{display:block;height:100%;width:0;border-radius:20px;background:linear-gradient(90deg,#0a84ff,#00c9b7);box-shadow:0 0 12px rgba(0,201,183,.6);transition:width .3s}'+
'.bgc-foot{flex:0 0 auto;display:flex;gap:9px;padding:13px 16px calc(13px + env(safe-area-inset-bottom));border-top:1px solid var(--line,rgba(255,255,255,.12))}'+
'.bgc-btn{flex:1;display:inline-flex;align-items:center;justify-content:center;gap:7px;border:0;border-radius:980px;padding:13px 16px;font-size:.86rem;font-weight:650;font-family:inherit;cursor:pointer;color:#fff;background:linear-gradient(96deg,#0a84ff,#2997ff 55%,#00c9b7);box-shadow:0 10px 26px rgba(10,132,255,.36);transition:filter .2s,transform .2s}'+
'.bgc-btn:hover{filter:brightness(1.08)}.bgc-btn:active{transform:scale(.97)}'+
'.bgc-btn.gh{flex:0 0 auto;background:transparent;border:1px solid var(--line-2,rgba(255,255,255,.22));color:inherit;box-shadow:none;font-size:.8rem;padding:13px 14px}'+
'.bgc-btn.gh:hover{border-color:#2997ff;color:#2997ff;filter:none}'+
'.bgc-btn:disabled{opacity:.45;cursor:not-allowed;filter:grayscale(.4)}'+
'@media(max-width:520px){.bgc-thumb{width:74px;height:74px;min-width:74px}.bgc-foot{flex-wrap:wrap}.bgc-btn.gh{flex:1}}'+
'@media(prefers-reduced-motion:reduce){.bgc-ov,.bgc-card,.bgc-item{animation:none}.bgc-thumb .sp::after{animation:none}}';
  document.head.appendChild(s);
}

function loadLib(){
  if(lib)return Promise.resolve(lib);
  if(libLoading)return libLoading;
  libLoading=import(LIB).then(function(m){
    if(!m||typeof m.removeBackground!=='function')throw new Error('La librería no cargó bien');
    lib=m;return m;
  }).catch(function(e){libLoading=null;throw e;});
  return libLoading;
}

function bounds(ctx,w,h){
  var d=ctx.getImageData(0,0,w,h).data,x,y,a,minX=w,minY=h,maxX=-1,maxY=-1;
  for(y=0;y<h;y++)for(x=0;x<w;x++){
    a=d[(y*w+x)*4+3];
    if(a>10){if(x<minX)minX=x;if(x>maxX)maxX=x;if(y<minY)minY=y;if(y>maxY)maxY=y;}
  }
  if(maxX<0)return null;
  return {x:minX,y:minY,w:maxX-minX+1,h:maxY-minY+1};
}

function square(blob,pad,target){
  return new Promise(function(res,rej){
    var url=URL.createObjectURL(blob),im=new Image();
    im.onload=function(){
      try{
        var t=document.createElement('canvas');t.width=im.naturalWidth;t.height=im.naturalHeight;
        var tc=t.getContext('2d');tc.drawImage(im,0,0);
        var b=bounds(tc,t.width,t.height);
        if(!b){URL.revokeObjectURL(url);rej(new Error('No quedó ningún producto visible'));return;}
        var out=document.createElement('canvas');out.width=target;out.height=target;
        var c=out.getContext('2d');
        c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
        var inner=target*(1-pad*2);
        var k=Math.min(inner/b.w,inner/b.h);
        var dw=b.w*k,dh=b.h*k;
        c.drawImage(im,b.x,b.y,b.w,b.h,(target-dw)/2,(target-dh)/2,dw,dh);
        URL.revokeObjectURL(url);
        out.toBlob(function(nb){nb?res(nb):rej(new Error('No se pudo generar el PNG'));},'image/png');
      }catch(e){URL.revokeObjectURL(url);rej(e);}
    };
    im.onerror=function(){URL.revokeObjectURL(url);rej(new Error('No se pudo leer la imagen'));};
    im.src=url;
  });
}

function readDataURL(file){
  return new Promise(function(res,rej){
    var r=new FileReader();
    r.onload=function(){res(r.result);};
    r.onerror=function(){rej(new Error('No se pudo leer el archivo'));};
    r.readAsDataURL(file);
  });
}

function remaining(inputId){
  var car=el(inputId==='add-image'?'add-photo-carousel':'edit-photo-carousel');
  var n=car?car.querySelectorAll('.photo-item').length:0;
  return Math.max(0,MAX-n);
}

function toast(msg){
  var w=el('toast-wrap');
  if(!w){try{console.log(msg);}catch(e){}return;}
  var t=ce('div','toast success');
  var s=ce('span');s.textContent='✓ '+msg;t.appendChild(s);
  w.appendChild(t);
  setTimeout(function(){t.style.transition='opacity .3s,transform .3s';t.style.opacity='0';t.style.transform='translateY(10px)';setTimeout(function(){t.remove();},300);},3400);
}

function close(){
  if(session){
    session.items.forEach(function(it){
      if(it.origUrl)URL.revokeObjectURL(it.origUrl);
      if(it.cleanUrl)URL.revokeObjectURL(it.cleanUrl);
    });
    if(session.ov&&session.ov.parentNode)session.ov.parentNode.removeChild(session.ov);
  }
  session=null;busy=false;
  document.body.classList.remove('lock');
}

function handOff(input,files){
  var ok=false;
  try{
    var dt=new DataTransfer();
    files.forEach(function(f){dt.items.add(f);});
    input.files=dt.files;
    ok=true;
  }catch(e){ok=false;}
  passThrough=true;
  try{input.dispatchEvent(new Event('change'));}catch(e){}
  passThrough=false;
  if(!ok)toast('Tu navegador no permitió reemplazar las fotos; se subieron las originales');
}

function statusChip(it){
  var map={idle:['idle','Sin cambios'],wait:['idle','En cola'],work:['work','Limpiando…'],done:['done','Fondo quitado'],skip:['skip','Original'],err:['err','Falló']};
  var m=map[it.status]||map.idle;
  return '<span class="bgc-st '+m[0]+'"><u></u>'+m[1]+'</span>';
}

function renderCard(it,i){
  var card=ce('div','bgc-item');
  card.style.animationDelay=(i*0.05)+'s';
  card.dataset.i=i;
  var showClean=it.view==='clean'&&it.cleanUrl;
  var src=showClean?it.cleanUrl:it.origUrl;
  card.innerHTML=
    '<div class="bgc-thumb"><img src="'+src+'" alt="">'+(it.status==='work'?'<div class="sp"></div>':'')+'</div>'+
    '<div class="bgc-meta">'+
      '<div class="bgc-nm">'+it.name+'</div>'+
      '<div class="bgc-sub">'+fmtKB(it.size)+(it.cleanBlob?' → '+fmtKB(it.cleanBlob.size)+' PNG':'')+'</div>'+
      '<div class="bgc-sw"><label class="bgc-t"><input type="checkbox" data-sw="'+i+'"'+(it.enabled?' checked':'')+(busy?' disabled':'')+'><i></i></label><span>Quitar fondo</span></div>'+
      statusChip(it)+
      (it.err?'<div class="bgc-sub" style="color:#ff8a80">'+it.err+'</div>':'')+
      (it.cleanUrl?'<div class="bgc-tabs"><button class="bgc-tab'+(showClean?'':' on')+'" data-view="'+i+'" data-v="orig">Original</button><button class="bgc-tab'+(showClean?' on':'')+'" data-view="'+i+'" data-v="clean">Limpia</button><button class="bgc-mini" data-re="'+i+'"'+(busy?' disabled':'')+'>Reprocesar</button></div>':'')+
    '</div>';
  return card;
}

function paint(){
  if(!session)return;
  var list=session.list;
  list.innerHTML='';
  session.items.forEach(function(it,i){list.appendChild(renderCard(it,i));});
  list.querySelectorAll('[data-sw]').forEach(function(c){
    c.addEventListener('change',function(){
      var it=session.items[+c.dataset.sw];
      it.enabled=c.checked;
      if(!it.enabled&&it.status!=='work'){it.status='idle';it.err='';}
      if(it.enabled&&it.status==='skip')it.status='idle';
      paint();
    });
  });
  list.querySelectorAll('[data-view]').forEach(function(b){
    b.addEventListener('click',function(){session.items[+b.dataset.view].view=b.dataset.v;paint();});
  });
  list.querySelectorAll('[data-re]').forEach(function(b){
    b.addEventListener('click',function(){
      var it=session.items[+b.dataset.re];
      it.enabled=true;it.status='idle';it.err='';
      if(it.cleanUrl){URL.revokeObjectURL(it.cleanUrl);it.cleanUrl=null;it.cleanBlob=null;}
      it.view='orig';paint();
    });
  });
  var any=session.items.some(function(it){return it.enabled;});
  session.go.textContent=any?'Procesar y continuar':'Continuar sin cambios';
  session.padOut.textContent=session.pad.value+'%';
}

function setProgress(p){
  if(session&&session.fill)session.fill.style.width=Math.round(p*100)+'%';
}

function build(input,files){
  styles();
  aborted=false;busy=false;
  var ov=ce('div','bgc-ov');
  var card=ce('div','bgc-card');
  card.innerHTML=
    '<div class="bgc-head"><div class="t"><strong>Limpiar fotos del producto</strong><span>El switch viene apagado. Enciéndelo solo en las que quieras sin fondo.</span></div>'+
    '<button class="bgc-x" type="button" aria-label="Cancelar"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg></button></div>'+
    '<div class="bgc-cfg"><label>Margen <input type="range" min="0" max="20" step="1" value="8" data-pad><b data-padout>8%</b></label>'+
    '<label>Tamaño <select data-size>'+TARGETS.map(function(t){return '<option value="'+t+'"'+(t===1024?' selected':'')+'>'+t+' px</option>';}).join('')+'</select></label></div>'+
    '<div class="bgc-note" data-note>La primera vez se descarga el modelo de IA (unos 40 MB) y queda guardado en el navegador. Después cada foto tarda pocos segundos.</div>'+
    '<div class="bgc-list" data-list></div>'+
    '<div class="bgc-bar"><i data-fill></i></div>'+
    '<div class="bgc-foot"><button class="bgc-btn gh" type="button" data-orig>Usar originales</button><button class="bgc-btn" type="button" data-go>Continuar sin cambios</button></div>';
  ov.appendChild(card);
  document.body.appendChild(ov);
  document.body.classList.add('lock');

  session={ov:ov,input:input,items:[],list:card.querySelector('[data-list]'),go:card.querySelector('[data-go]'),
    orig:card.querySelector('[data-orig]'),pad:card.querySelector('[data-pad]'),padOut:card.querySelector('[data-padout]'),
    size:card.querySelector('[data-size]'),fill:card.querySelector('[data-fill]'),note:card.querySelector('[data-note]')};

  files.forEach(function(f){
    session.items.push({file:f,name:f.name,size:f.size,origUrl:URL.createObjectURL(f),cleanUrl:null,cleanBlob:null,
      enabled:false,status:'idle',err:'',view:'orig'});
  });

  session.pad.addEventListener('input',function(){session.padOut.textContent=session.pad.value+'%';});
  card.querySelector('.bgc-x').addEventListener('click',function(){
    if(busy){aborted=true;session.go.disabled=true;session.orig.disabled=true;return;}
    input.value='';close();
  });
  ov.addEventListener('click',function(e){if(e.target===ov&&!busy){input.value='';close();}});
  session.orig.addEventListener('click',function(){
    if(busy)return;
    var fs=session.items.map(function(it){return it.file;});
    var inp=session.input;close();handOff(inp,fs);
  });
  session.go.addEventListener('click',run);
  paint();
  setTimeout(function(){try{card.querySelector('.bgc-x').focus();}catch(e){}},60);
}

async function run(){
  if(busy||!session)return;
  var S=session,items=S.items,input=S.input;
  var targets=items.filter(function(it){return it.enabled;});
  if(!targets.length){
    var fs0=items.map(function(it){return it.file;});
    close();handOff(input,fs0);return;
  }
  busy=true;aborted=false;
  S.go.disabled=true;S.orig.disabled=true;
  items.forEach(function(it){if(it.enabled&&it.status!=='done')it.status='wait';});
  paint();
  var pad=parseInt(S.pad.value,10)/100,target=parseInt(S.size.value,10);
  var done=0;
  try{
    S.note.className='bgc-sub';
    S.note.textContent='Preparando el modelo de IA… la primera vez puede tardar.';
    var m=await loadLib();
    if(aborted)throw new Error('abort');
    S.note.textContent='Limpiando fondos…';
    for(var i=0;i<items.length;i++){
      if(aborted)break;
      var it=items[i];
      if(!it.enabled){it.status='skip';paint();continue;}
      if(it.cleanBlob){it.status='done';done++;setProgress(done/targets.length);paint();continue;}
      it.status='work';it.err='';paint();
      try{
        var data=await readDataURL(it.file);
        var blob=await m.removeBackground(data,{model:'isnet',output:{format:'image/png',quality:1}});
        var out=await square(blob,pad,target);
        if(aborted)break;
        if(it.cleanUrl)URL.revokeObjectURL(it.cleanUrl);
        it.cleanBlob=out;it.cleanUrl=URL.createObjectURL(out);it.view='clean';it.status='done';
      }catch(e){
        it.status='err';it.err=(e&&e.message)?e.message:'No se pudo procesar';
      }
      done++;setProgress(done/targets.length);paint();
    }
  }catch(e){
    if(!aborted){
      S.note.className='bgc-note';
      S.note.textContent='No se pudo cargar el motor de limpieza ('+(e&&e.message?e.message:'error')+'). Puedes subir las fotos originales sin problema.';
    }
  }
  if(aborted){input.value='';close();return;}
  var failed=items.filter(function(it){return it.enabled&&it.status==='err';});
  if(failed.length){
    busy=false;S.go.disabled=false;S.orig.disabled=false;
    S.go.textContent='Continuar igual';
    S.note.className='bgc-note';
    S.note.textContent=failed.length+' foto(s) no se pudieron limpiar. Puedes reintentar, apagar su switch, o continuar y subirlas originales.';
    paint();
    S.go.onclick=function(){
      var fs=items.map(function(it){
        return (it.enabled&&it.cleanBlob)?new File([it.cleanBlob],it.name.replace(/\.[^.]+$/,'')+'.png',{type:'image/png'}):it.file;
      });
      var inp=input;close();handOff(inp,fs);
    };
    return;
  }
  var files=items.map(function(it){
    return (it.enabled&&it.cleanBlob)?new File([it.cleanBlob],it.name.replace(/\.[^.]+$/,'')+'.png',{type:'image/png'}):it.file;
  });
  var cleaned=items.filter(function(it){return it.enabled&&it.cleanBlob;}).length;
  close();
  handOff(input,files);
  if(cleaned)toast(cleaned+' foto(s) sin fondo, centradas y cuadradas');
}

function hook(id){
  var input=el(id);
  if(!input||input.dataset.bgc==='1')return;
  input.dataset.bgc='1';
  input.addEventListener('change',function(e){
    if(passThrough)return;
    var files=Array.from(input.files||[]);
    if(!files.length)return;
    e.stopImmediatePropagation();
    e.preventDefault();
    var room=remaining(id);
    if(room<=0){input.value='';toast('Este producto ya tiene '+MAX+' fotos');return;}
    var use=files.slice(0,room);
    build(input,use);
  },true);
}

function boot(){hook('add-image');hook('edit-image');}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
[400,1200,2600].forEach(function(t){setTimeout(boot,t);});
document.addEventListener('keydown',function(e){
  if(e.key==='Escape'&&session&&!busy){session.input.value='';close();}
});
try{
  new MutationObserver(function(){boot();}).observe(document.documentElement,{childList:true,subtree:true});
}catch(e){}
})();
