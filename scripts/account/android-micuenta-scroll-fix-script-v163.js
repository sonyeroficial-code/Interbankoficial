(function(){
  if(!/Android/i.test(navigator.userAgent || '')) return;
  document.documentElement.classList.add('ibk-android-scrollfix');
})();
