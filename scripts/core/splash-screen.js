!function(){var s=document.getElementById('splash');if(!s)return;
    var o=new MutationObserver(function(){var r=document.querySelector('app-root');
    if(r&&r.children.length>0){s.classList.add('hide');setTimeout(function(){s.remove()},500);o.disconnect()}});
    o.observe(document.querySelector('app-root'),{childList:true,subtree:true});
    setTimeout(function(){if(s.parentNode){s.classList.add('hide');setTimeout(function(){s.remove()},500)}},8000)}()
