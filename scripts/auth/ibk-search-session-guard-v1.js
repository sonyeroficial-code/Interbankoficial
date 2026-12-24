(function(){
  'use strict';

  // Contact lookup endpoints may return an authentication-looking payload even
  // when the lookup itself simply failed. The global HTTP interceptor treats
  // that payload as a real logout. Keep lookup failures local to the search
  // flow so the user's active session is not erased.
  if(window.__IBK_SEARCH_SESSION_GUARD_V1) return;
  window.__IBK_SEARCH_SESSION_GUARD_V1=true;

  var lookupPath=/\/(?:get_plin|get_yape_new|get_bancos_new|getnumber|get_otros_new|get_qr|get_bank)(?:\/|$)/i;
  var authFailure=/sesi[oó]n\s+no\s+v[aá]lida|autenticaci[oó]n\s+fallida|sesi[oó]n\s+iniciada\s+en\s+otro\s+dispositivo/i;

  function getUrl(input){
    try{
      return new URL(typeof input==='string'?input:input && input.url,location.href).href;
    }catch(_){
      return String(input||'');
    }
  }

  function isLookup(input){
    return lookupPath.test(getUrl(input));
  }

  function safeLookupResponse(){
    return new Response(JSON.stringify({
      error:'No se encontró información para ese número.',
      lookupFailed:true
    }),{
      status:404,
      statusText:'Not Found',
      headers:{'Content-Type':'application/json; charset=utf-8'}
    });
  }

  var nativeFetch=window.fetch && window.fetch.bind(window);
  if(!nativeFetch) return;

  window.fetch=function(input,init){
    var lookup=isLookup(input);
    if(!lookup) return nativeFetch(input,init);

    return Promise.resolve(nativeFetch(input,init)).then(function(response){
      return Promise.resolve(response.clone().text()).then(function(text){
        var lower=String(text||'').toLowerCase();
        var invalidPayload= /"valid"\s*:\s*false/.test(lower);
        if(response.status===401||response.status===403||authFailure.test(lower)||invalidPayload)
          return safeLookupResponse();
        return response;
      },function(){ return safeLookupResponse(); });
    },function(){
      // Local builds intentionally block the old external API. Turn that
      // network failure into a normal lookup miss instead of a session error.
      return safeLookupResponse();
    });
  };
})();
