(function(){
  function attachSwipeClose(){
    var panel = document.querySelector('app-plin .alerta:has(.demo-selector-back)');
    if(!panel || panel.getAttribute('data-swipe-ready') === '1') return;

    panel.setAttribute('data-swipe-ready','1');

    var startY = 0;
    var currentY = 0;
    var dragging = false;
    var content = panel.querySelector('div:last-child');
    var closeBtn = panel.querySelector('.demo-selector-back');

    function canStartDrag(target){
      /* Solo iniciar el gesto si tocan cerca de la parte superior
         o sobre la barrita / título / buscador superior. */
      if(!target) return false;
      var rect = panel.getBoundingClientRect();
      var y = (target.getBoundingClientRect && target.getBoundingClientRect().top) || rect.top;
      return y - rect.top < 160;
    }

    function applyTransform(y){
      panel.style.transform = 'translateY(' + y + 'px)';
    }

    function resetPanel(){
      panel.classList.remove('dragging');
      panel.style.transition = 'transform .18s ease';
      applyTransform(0);
      setTimeout(function(){ panel.style.transition = ''; }, 220);
    }

    function closePanel(){
      panel.classList.remove('dragging');
      panel.style.transition = 'transform .16s ease';
      applyTransform(panel.offsetHeight);
      setTimeout(function(){
        if(closeBtn) closeBtn.click();
        panel.style.transition = '';
        panel.style.transform = '';
      }, 120);
    }

    panel.addEventListener('touchstart', function(e){
      if(!canStartDrag(e.target)) return;
      startY = e.touches[0].clientY;
      currentY = startY;
      dragging = true;
      panel.classList.add('dragging');
    }, {passive:true});

    panel.addEventListener('touchmove', function(e){
      if(!dragging) return;
      currentY = e.touches[0].clientY;
      var delta = currentY - startY;
      if(delta <= 0){
        applyTransform(0);
        return;
      }
      /* Si el usuario hace scroll dentro de la lista, no arrastres el panel
         salvo que la lista esté arriba del todo. */
      if(content && content.scrollTop > 0 && delta < 35){
        return;
      }
      applyTransform(delta);
    }, {passive:true});

    panel.addEventListener('touchend', function(){
      if(!dragging) return;
      var delta = currentY - startY;
      dragging = false;
      if(delta > 90){
        closePanel();
      }else{
        resetPanel();
      }
    });

    panel.addEventListener('touchcancel', function(){
      if(!dragging) return;
      dragging = false;
      resetPanel();
    });
  }

  var mo = new MutationObserver(attachSwipeClose);
  mo.observe(document.documentElement, {childList:true, subtree:true});

  if(document.readyState === 'loading'){
    document.addEventListener('DOMContentLoaded', attachSwipeClose, {once:true});
  }else{
    attachSwipeClose();
  }
})();
