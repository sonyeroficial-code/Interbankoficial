(function(){
  'use strict';
  function loadFirebase(){
    if(document.querySelector('script[data-ibk-firebase-module]')) return;
    const script=document.createElement('script');
    script.type='module';
    script.src='./scripts/core/firebase-app.module.js?build=20261227-APROBACION-REST-DEVICE';
    script.dataset.ibkFirebaseModule='1';
    document.head.appendChild(script);
  }

  if(navigator.onLine){
    loadFirebase();
  }else{
    window.addEventListener('online',function(){ location.reload(); },{once:true});
  }
}());
