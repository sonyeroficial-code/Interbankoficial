/* iPhone y Android: mismos SVG y bloques de Plinear sin alterar el flujo de pagos. */
(function(){
  'use strict';
  var ua=navigator.userAgent||'';
  var mobile=/Android|iPad|iPhone|iPod/i.test(ua) ||
    (navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
  if(!mobile)return;
  document.documentElement.classList.add('ibk-ios-plin-extras-v1');
  var KEY='ibk-plin-favoritos-personales-v1';
  var modal=null, scheduled=false;
  function el(tag,klass,content){
    var n=document.createElement(tag);
    if(klass)n.className=klass;
    if(content!==undefined)n.textContent=content;
    return n;
  }
  function lista(){
    try{
      var d=JSON.parse(localStorage.getItem(KEY)||'[]');
      return Array.isArray(d)?d.filter(function(x){return x&&typeof x.nombre==='string'&&/^9\d{8}$/.test(x.numero);}).slice(0,12):[];
    }catch(_){return [];}
  }
  function guardar(items){
    try{localStorage.setItem(KEY,JSON.stringify(items));return true;}catch(_){return false;}
  }
  function entrarContacto(root,numero){
    var input=root.querySelector('.plin-contactos-buscador input');
    if(!input)return;
    var set=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value');
    if(set&&set.set)set.set.call(input,numero);else input.value=numero;
    input.dispatchEvent(new Event('input',{bubbles:true}));
    setTimeout(function(){
      if(!root.isConnected)return;
      var row=root.querySelector('.plin-contactos-nuevo-fila');
      if(row)row.click();
    },100);
  }
  function renderFav(root){
    var wrap=root.querySelector('.plin-ios-favoritos');
    if(!wrap)return;
    var body=wrap.querySelector('.plin-ios-fav-body');
    body.replaceChildren();
    var saved=lista();
    if(saved.length){
      var chips=el('div','plin-ios-fav-chips');
      saved.slice(0,3).forEach(function(f){
        var button=el('button','plin-ios-fav-chip',f.nombre);
        button.type='button';button.title='Plinear a '+f.nombre;
        button.addEventListener('click',function(){entrarContacto(root,f.numero);});
        chips.append(button);
      });
      body.append(chips);
    }else{
      body.append(el('p','plin-ios-fav-copy','Aquí verás tus plineos favoritos para poder pagar al toque'));
    }
    var add=el('button','plin-ios-fav-action');add.type='button';
    add.append(el('span','',saved.length?'Agregar otro favorito':'Agregar un plineo favorito'),el('span','plin-ios-fav-plus','+'));
    add.addEventListener('click',function(){abrirModal(root);});
    body.append(add);
  }
  function cerrarModal(){if(modal){modal.remove();modal=null;}}
  function abrirModal(root){
    cerrarModal();
    modal=el('div','plin-ios-fav-modal');modal.setAttribute('role','presentation');
    var dialog=el('form','plin-ios-fav-dialog');
    dialog.setAttribute('role','dialog');dialog.setAttribute('aria-modal','true');
    dialog.setAttribute('aria-label','Guardar plineo favorito');
    dialog.append(el('h3','','Guardar plineo favorito'));
    var nameLabel=el('label','','Nombre del contacto');
    var name=el('input');name.type='text';name.autocomplete='off';name.maxLength=45;name.required=true;
    name.placeholder='Nombre';
    var numberLabel=el('label','','Número de celular');
    var number=el('input');number.type='tel';number.inputMode='numeric';number.maxLength=9;number.required=true;
    number.placeholder='9 dígitos';
    var error=el('span','plin-ios-fav-error','');error.setAttribute('aria-live','polite');
    var buttons=el('div','plin-ios-fav-modal-actions');
    var cancel=el('button','','Cancelar');cancel.type='button';cancel.addEventListener('click',cerrarModal);
    var save=el('button','plin-ios-fav-save','Guardar');save.type='submit';
    buttons.append(cancel,save);
    dialog.append(nameLabel,name,numberLabel,number,error,buttons);
    dialog.addEventListener('submit',function(e){
      e.preventDefault();
      var n=name.value.trim(),tel=number.value.replace(/\D/g,'');
      if(n.length<2||!/^9\d{8}$/.test(tel)){
        error.textContent='Escribe un nombre y un celular peruano de 9 dígitos.';return;
      }
      var items=lista().filter(function(x){return x.numero!==tel;});
      items.unshift({nombre:n,numero:tel});
      if(!guardar(items.slice(0,12))){error.textContent='No se pudieron guardar tus favoritos en este dispositivo.';return;}
      cerrarModal();renderFav(root);
    });
    modal.addEventListener('click',function(e){if(e.target===modal)cerrarModal();});
    modal.append(dialog);document.body.append(modal);
    name.focus();
  }
  function instalar(){
    scheduled=false;
    var root=document.querySelector('app-plin .plin-contactos-pantalla');
    if(!root){if(modal)cerrarModal();return;}
    if(root.querySelector('.plin-ios-favoritos'))return;
    var anchor=root.querySelector(':scope > .plin-ref-saldo');
    if(!anchor)return;
    var fav=el('section','plin-ios-favoritos');fav.setAttribute('aria-label','Plineos favoritos');
    var star=el('img','plin-ios-fav-icon');star.src='./assets/home/estrella-home.svg';star.alt='';
    fav.append(star,el('div','plin-ios-fav-body'));
    var whatsapp=el('div','plin-ios-whatsapp');
    var icon=el('img');icon.src='./assets/home/WhatsAppplin.svg';icon.alt='';
    whatsapp.append(icon,el('span','plin-ios-whatsapp-text','Afíliate y paga por WhatsApp'),el('span','plin-ios-whatsapp-arrow','➜'));
    root.insertBefore(fav,anchor);
    root.insertBefore(whatsapp,anchor);
    renderFav(root);
  }
  function schedule(){if(!scheduled){scheduled=true;requestAnimationFrame(instalar);}}
  function start(){
    schedule();
    var host=document.querySelector('app-root')||document.body;
    new MutationObserver(schedule).observe(host,{childList:true,subtree:true});
    window.addEventListener('pageshow',schedule);
    window.addEventListener('popstate',schedule);
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});
  else start();
})();
