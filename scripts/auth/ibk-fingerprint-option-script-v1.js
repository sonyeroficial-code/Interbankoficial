(function(){
  'use strict';
  var STORAGE_KEY='ibk_huella_digital_activada';
  var raf=0;

  function fingerprintSvg(){
    return '<img class="ibk-fingerprint-icon" src="assets/login/huella.svg" alt="" draggable="false">';
  }


  function xIconSvg(){
    return '<svg viewBox="0 0 16 16" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 4l8 8M12 4L4 12"/></svg>';
  }

  function checkIconSvg(){
    return '<svg viewBox="0 0 16 16" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M3.7 8.4l2.7 2.8 5.8-6"/></svg>';
  }

  function getEnabled(){
    try{return localStorage.getItem(STORAGE_KEY)==='1';}catch(e){return false;}
  }
  function setEnabled(v){
    try{localStorage.setItem(STORAGE_KEY,v?'1':'0');}catch(e){}
  }
  function paint(card,enabled){
    card.setAttribute('data-enabled',enabled?'true':'false');
    card.setAttribute('aria-checked',enabled?'true':'false');
    var knob=card.querySelector('.ibk-fingerprint-knob');
    if(knob) knob.innerHTML=enabled?checkIconSvg():xIconSvg();
  }

  function build(){
    var app=document.querySelector('app-ibk-login');
    if(!app) return;
    var input=app.querySelector('input.clave, input[placeholder*="contrase" i]');
    var loginBtn=app.querySelector('button.btnIngresar:not(.imgHuella)');
    if(!input || !loginBtn) return;

    var existing=app.querySelector('.ibk-fingerprint-option');
    if(existing) return;

    var row=loginBtn.parentElement;
    if(!row || !row.parentElement) return;

    var card=document.createElement('div');
    card.className='ibk-fingerprint-option';
    card.setAttribute('role','switch');
    card.setAttribute('tabindex','0');
    card.setAttribute('aria-label','Activar Huella Digital');
    card.innerHTML='<div class="ibk-fingerprint-left">'+fingerprintSvg()+'<span class="ibk-fingerprint-label">Activar Huella Digital</span></div><span class="ibk-fingerprint-switch" aria-hidden="true"><span class="ibk-fingerprint-knob">×</span></span>';
    paint(card,getEnabled());

    function toggle(){
      var next=card.getAttribute('data-enabled')!=='true';
      setEnabled(next);
      paint(card,next);
    }
    card.addEventListener('click',toggle);
    card.addEventListener('keydown',function(ev){
      if(ev.key==='Enter' || ev.key===' '){ev.preventDefault();toggle();}
    });

    row.insertAdjacentElement('afterend',card);
  }

  function schedule(){
    if(raf) return;
    raf=requestAnimationFrame(function(){raf=0;build();});
  }

  new MutationObserver(schedule).observe(document.documentElement,{childList:true,subtree:true});
  window.addEventListener('pageshow',schedule,true);
  window.addEventListener('hashchange',schedule,true);
  window.addEventListener('popstate',schedule,true);
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',schedule,{once:true});
  else schedule();
  setTimeout(schedule,250);
  setTimeout(schedule,900);
  setTimeout(schedule,1800);
})();
