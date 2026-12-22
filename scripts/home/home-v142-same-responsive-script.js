(function(){
  "use strict";

  function norm(el){
    return (el && el.textContent || "").replace(/\s+/g," ").trim().toLowerCase();
  }


  function getAccounts(){
    try{
      var a=JSON.parse(localStorage.getItem("mis_cuentas")||"[]");
      if(Array.isArray(a)&&a.length) return a;
    }catch(e){}
    return [{
      nombre:"Cuenta Simple Soles",
      moneda:"PEN",
      saldo:localStorage.getItem("saldo")||"0"
    }];
  }

  function formatMoney(v){
    var n=parseFloat(String(v==null?"0":v).replace(/,/g,""));
    if(!isFinite(n)) n=0;
    return n.toLocaleString("en-US",{minimumFractionDigits:2,maximumFractionDigits:2});
  }

  function clickFooter(text){
    var items=[].slice.call(document.querySelectorAll("app-footer .footer > div"));
    if(!items.length) return false;

    var wanted=String(text||"").toLowerCase();

    /* En el footer original, el segundo botón ES Operaciones.
       Visualmente ahora dice Movimientos, pero conserva el mismo listener Angular. */
    if(wanted==="operaciones" || wanted==="movimientos"){
      if(items[1]){items[1].click();return true}
    }

    var el=items.find(function(x){
      return norm(x).indexOf(wanted)!==-1;
    });
    if(el){el.click();return true}
    return false;
  }

  function clickOldHome(selector, contains){
    var root=document.querySelector("app-home .bienvenida-box");
    if(!root) return false;
    var items=[].slice.call(root.querySelectorAll(selector));
    var el=contains ? items.find(function(x){return norm(x).indexOf(contains.toLowerCase())!==-1}) : items[0];
    if(el){el.click();return true}
    return false;
  }

  function originalPlin(){
    return clickOldHome(".contacto","plinear a");
  }

  function originalAccount(){
    return clickOldHome(".cuenta");
  }

  function originalMenu(){
    var root=document.querySelector("app-home .bienvenida-box");
    if(!root) return false;
    var imgs=root.querySelectorAll("img.imgtop");
    if(imgs.length){imgs[0].click();return true}
    return false;
  }

  function originalEdit(){
    var root=document.querySelector("app-home .bienvenida-box");
    if(!root) return false;
    var box=root.querySelector(".boxprod");
    if(!box) return false;
    var svg=box.querySelector("svg");
    if(svg && svg.parentElement){svg.parentElement.click();return true}
    return false;
  }

  function openOperation(text){
    var wanted=String(text||"").toLowerCase();

    function clickExactOperation(){
      var items=[].slice.call(document.querySelectorAll("app-operaciones .ops-item"));
      var item=items.find(function(el){
        return norm(el).indexOf(wanted)!==-1;
      });
      if(item){
        item.click();
        return true;
      }
      return false;
    }

    /* Si ya estamos en Operaciones, usa directamente el botón Angular original. */
    if(clickExactOperation()) return;

    /* Si estamos en Home, pulsa el segundo botón del footer ORIGINAL
       (Operaciones, mostrado visualmente como Movimientos). */
    if(!clickFooter("operaciones")) return;

    var tries=0;
    var timer=setInterval(function(){
      tries++;
      if(clickExactOperation() || tries>50){
        clearInterval(timer);
      }
    },80);
  }

  function build(){

    var root=document.querySelector("app-home .bienvenida-box");
    if(!root || root.querySelector(".homeV142")) return;

    var accounts=getAccounts();
    var active=parseInt(localStorage.getItem("cuenta_activa")||"0",10);
    if(!accounts[active]) active=0;
    var ordered=accounts.map(function(acc,index){return {acc:acc||{},index:index}});
    if(active>0 && ordered[active]){
      var principal=ordered.splice(active,1)[0];
      ordered.unshift(principal);
    }
    var accountCards=ordered.map(function(entry,pos){
      var acc=entry.acc||{};
      var name=acc.nombre||"Cuenta Simple Soles";
      var symbol=acc.moneda==="USD"?"$":"S/";
      var amount=formatMoney(acc.saldo);
      return '<button class="homeV142Account" data-a="account" data-account-index="'+entry.index+'">'+
        '<div class="homeV142Pig"><img src="assets/home/home-productos-alcancia.svg" alt=""></div>'+
        '<div class="homeV142AccountInfo"><span class="homeV142AccountName">'+name+'</span>'+
          '<span class="homeV142Amount" data-real="'+symbol+' '+amount+'">'+symbol+' '+amount+'</span>'+
          '<span class="homeV142Sub">Saldo disponible</span></div>'+
        '<span class="homeV142Chevron">›</span>'+
      '</button>';
    }).join("");

    var view=document.createElement("div");
    view.className="homeV142";
    view.innerHTML=
      '<div class="homeV142Top">'+
        '<div class="homeV142Topbar">'+
          '<button class="homeV142Side" data-a="menu" style="border:0;background:transparent"><img src="assets/menu-icon.svg" alt=""></button>'+
          '<div class="homeV142Logo"><img class="homeV142LogoText" src="assets/login/interbank-login.svg" alt=""></div>'+
          '<div class="homeV142Side"><img src="assets/home/campana-icon.svg" alt=""></div>'+
        '</div>'+
      '</div>'+
      '<div class="homeV142Sheet">'+
        '<div class="homeV142Tabs">'+
          '<button class="homeV142Tab active" data-tab="ops">Mis operaciones</button>'+
          '<button class="homeV142Tab" data-tab="products">Mis productos</button>'+
        '</div>'+
        '<section class="homeV142View active" data-view="ops">'+
          '<div class="homeV142Rate">T.C. referencial: Compra: 3.720 &nbsp; Venta: 3.815</div>'+
          '<div class="homeV142Grid">'+
            '<button class="homeV142Op" data-a="plin"><div class="homeV142Icon"><img src="assets/home/Plin-home.svg"></div><span>Plinear</span></button>'+
            '<button class="homeV142Op" data-a="account"><div class="homeV142Icon"><img src="assets/configurar-mis-tarjetas-icon.svg"></div><span>Ver datos<br>de tarjeta</span></button>'+
            '<button class="homeV142Op" data-a="transfer"><div class="homeV142Icon"><img src="assets/transferencias-icon.svg"></div><span>Transferir<br>dinero</span></button>'+
            '<button class="homeV142Op" data-a="services"><div class="homeV142Icon"><img src="assets/servicios-icon.svg"></div><span>Pagar<br>servicios</span></button>'+
            '<button class="homeV142Op" data-a="operations"><div class="homeV142Icon"><img src="assets/transferencias-icon.svg"></div><span>Cambiar<br>moneda</span></button>'+
            '<button class="homeV142Op" data-a="recharge"><div class="homeV142Icon"><img src="assets/celular-p-icon.svg"></div><span>Recargar<br>celular</span></button>'+
            '<button class="homeV142Op add" data-a="edit"><div class="homeV142Icon"><img src="assets/home/tarjeta-home.svg"></div><span>Agregar<br>producto</span></button>'+
            '<button class="homeV142Op" data-a="more"><div class="homeV142Icon"><div class="homeV142Arrow">⌄</div></div><span>Ver más<br>opciones</span></button>'+
          '</div>'+
          '<div class="homeV142Pills">'+
            '<button class="homeV142Pill" data-a="plin"><img src="assets/home/WhatsAppplin.svg">¡Plinea por Whatsapp aquí!</button>'+
            '<button class="homeV142Pill homeV142Benefits"><img src="assets/home/avion-home.svg" alt=""> Beneficios</button>'+
          '</div>'+
          '<span class="homeV142Title">Favoritos</span>'+
          '<div class="homeV142Fav"><div class="homeV142Star"><img src="assets/home/estrella-home.svg" alt=""></div><div class="homeV142FavText">Aquí verás tus plineos, pagos, transferencias y otras operaciones favoritas</div></div>'+
          '<span class="homeV142Title">Mis finanzas</span>'+
          '<div class="homeV142Finance"></div>'+
        '</section>'+
        '<section class="homeV142View" data-view="products">'+
          '<div class="homeV142ProductsHead"><div class="homeV142ProductsTitle">'+
              '<img src="assets/home/home-productos-tarjeta-ojo.svg" alt="">'+
              '<span>Ver datos de tarjeta</span></div>'+
            '<div class="homeV142Tools">'+
              '<button class="homeV142Tool" type="button" data-a="balance" aria-label="Ocultar o mostrar saldo"><img src="assets/ojo-cerrado-icon.svg" alt=""></button>'+
            '</div>'+
          '</div>'+
          accountCards+

          '<div class="homeV142Debit"><div class="homeV142DebitIcon"><img src="assets/home/home-productos-visa.svg" alt="VISA"></div>'+
            '<span>Débito Clásica</span><span class="homeV142Chevron">›</span></div>'+
          '<div class="homeV142Invest"><div class="homeV142InvestIcon"><img src="assets/home/home-productos-inversiones.svg" alt=""></div>'+
            '<div class="homeV142InvestInfo"><strong>Mis inversiones</strong><span>Explorar productos</span></div>'+
            '<span class="homeV142Chevron">›</span></div>'+
          '<button class="homeV142Add" data-a="edit"><div class="homeV142Plus">＋</div>'+
            '<div><strong>Agregar nuevo producto</strong><span>Obtén una cuenta, tarjeta y más.</span></div></button>'+
          '<div class="homeV142Pills homeV142ProductsPills">'+
            '<div class="homeV142Pill homeV142Benefits"><img src="assets/home/avion-home.svg" alt="">Millas Benefit</div>'+
            '<div class="homeV142Pill"><img src="assets/home/home-productos-calendario.svg" alt="">Programar pagos</div>'+
            '<div class="homeV142Pill"><img src="assets/home/home-productos-google-pay.svg" alt="">Afiliar Google Pay</div>'+
          '</div>'+
          '<span class="homeV142Title">Favoritos</span>'+
          '<div class="homeV142Fav"><div class="homeV142Star"><img src="assets/home/estrella-home.svg" alt=""></div><div class="homeV142FavText">Aquí verás tus plineos, pagos, transferencias y otras operaciones favoritas</div></div>'+
        '</section>'+
      '</div>';

    var footer=root.querySelector("app-footer");
    root.insertBefore(view,footer||null);
    root.classList.add("homeV142Ready");

    // Skeleton de la primera pantalla. Los accesos siguen siendo los originales:
    // solo se muestran las formas grises cuando hay iconos aún descargándose.
    (function showHomeIconsWhenReady(){
      var grid=view.querySelector('.homeV142View[data-view="ops"] .homeV142Grid');
      if(!grid) return;
      var icons=[].slice.call(grid.querySelectorAll('.homeV142Icon img'));
      var pending=icons.filter(function(img){return !img.complete;});
      if(!pending.length) return; // caché lista: mostrar directamente los iconos

      grid.classList.add('ibk-home-icons-loading');
      grid.setAttribute('aria-busy','true');
      var start=Date.now();
      var finished=false;
      var safetyTimer=null;
      function reveal(){
        if(finished) return;
        finished=true;
        if(safetyTimer!==null) clearTimeout(safetyTimer);
        grid.classList.remove('ibk-home-icons-loading');
        grid.removeAttribute('aria-busy');
      }
      function allSettled(){
        // Evita un parpadeo cuando una imagen tarda pocos milisegundos.
        setTimeout(reveal,Math.max(0,300-(Date.now()-start)));
      }
      safetyTimer=setTimeout(reveal,9000); // nunca bloquear accesos por una imagen fallida
      Promise.all(pending.map(function(img){
        return new Promise(function(done){
          if(img.complete){done();return;}
          img.addEventListener('load',done,{once:true});
          img.addEventListener('error',done,{once:true});
        });
      })).then(allSettled,allSettled);
    })();

    // «Ver más opciones»: bottom sheet based on the existing Home buttons,
    // with the SAME vh/vw/safe-area sizing rules and the same event delegation.
    // The original Home and app-footer remain in place beneath the dialog.
    var moreDialog=document.createElement("dialog");
    moreDialog.id="homeV142MoreDialog";
    moreDialog.className="homeV142MoreDialog";
    moreDialog.setAttribute("aria-labelledby","homeV142MoreTitle");
    moreDialog.setAttribute("aria-modal","true");
    moreDialog.innerHTML='<div class="homeV142MoreHandle" aria-hidden="true"></div>'+
      '<div class="homeV142MoreHeader"><h2 id="homeV142MoreTitle">Mis operaciones</h2>'+
      '<button type="button" class="homeV142MoreClose" aria-label="Cerrar Mis operaciones">×</button></div>'+
      '<div class="homeV142MoreScroll"><div class="homeV142MoreGrid"></div></div>';
    var moreGrid=moreDialog.querySelector(".homeV142MoreGrid");
    var homeBtns=[].slice.call(view.querySelectorAll('.homeV142View[data-view="ops"] .homeV142Grid > .homeV142Op'));
    // Seven native Home shortcuts are reused, NOT duplicated business logic.
    homeBtns.slice(0,7).forEach(function(btn,i){
      var copy=btn.cloneNode(true);
      if(i===1){
        var tag=document.createElement('span');
        tag.className='homeV142MoreTag homeV142MoreTagNew';
        tag.textContent='Nuevo';
        copy.querySelector('.homeV142Icon')?.appendChild(tag);
      }
      moreGrid.appendChild(copy);
    });
    function makeMoreButton(action,label,icon,tag){
      var btn=document.createElement('button');
      btn.type='button'; btn.className='homeV142Op'; btn.dataset.a=action;
      var box=document.createElement('div'); box.className='homeV142Icon';
      var img=document.createElement('img'); img.src=icon; img.alt=''; box.appendChild(img);
      if(tag){var badge=document.createElement('span');badge.className='homeV142MoreTag homeV142MoreTagPlin';badge.textContent=tag;box.appendChild(badge)}
      var caption=document.createElement('span');caption.innerHTML=label;
      btn.appendChild(box);btn.appendChild(caption);return btn;
    }
    moreGrid.appendChild(makeMoreButton('withdraw','Retirar<br>sin tarjeta','assets/retiro-sin-tarjeta-icon.svg'));
    moreGrid.appendChild(makeMoreButton('paycard','Pagar<br>tarjeta','assets/configurar-mis-tarjetas-icon.svg'));
    moreGrid.appendChild(makeMoreButton('transport','Recargar<br>transporte','assets/transporte-p-icon.svg','Plin'));
    view.appendChild(moreDialog);
    var moreOpener=null;
    function openMore(button){
      moreOpener=button;
      if(!moreDialog.open) moreDialog.showModal();
      moreDialog.querySelector('.homeV142MoreScroll').scrollTop=0;
    }
    moreDialog.querySelector('.homeV142MoreClose').addEventListener('click',function(){moreDialog.close()});
    moreDialog.addEventListener('click',function(e){
      if(e.target===moreDialog){moreDialog.close();return;}
      if(e.target.closest('.homeV142MoreGrid .homeV142Op')) moreDialog.close();
    });
    moreDialog.addEventListener('close',function(){
      if(moreOpener && moreOpener.isConnected) moreOpener.focus({preventScroll:true});
    });

    // Navegacion horizontal nativa entre las dos pestañas de Home.
    // Se respeta el scroll vertical del mismo .bienvenida-box y su cabecera fija.
    var tabs=[].slice.call(view.querySelectorAll(".homeV142Tab"));
    var views=[].slice.call(view.querySelectorAll(".homeV142View"));
    var sheet=view.querySelector(".homeV142Sheet");
    var viewport=document.createElement("div");
    var track=document.createElement("div");
    viewport.className="homeV142SwipeViewport";
    track.className="homeV142SwipeTrack";
    sheet.insertBefore(viewport,views[0]);
    viewport.appendChild(track);
    views.forEach(function(panel){track.appendChild(panel)});

    var pageIndex=0;
    var swipeState=null;
    var resizeRAF=0;
    function fitCurrentPage(){
      var panel=views[pageIndex];
      if(!panel || !panel.isConnected) return;
      var height=panel.offsetHeight;
      if(height>0) viewport.style.height=height+"px";
    }
    function schedulePageSize(){
      if(resizeRAF) cancelAnimationFrame(resizeRAF);
      resizeRAF=requestAnimationFrame(function(){resizeRAF=0;fitCurrentPage()});
    }
    function pageTransform(dx){
      return "translate3d(calc("+(-pageIndex*50)+"% + "+dx+"px),0,0)";
    }
    function selectPage(next){
      next=Math.max(0,Math.min(views.length-1,next));
      pageIndex=next;
      tabs.forEach(function(t,i){
        var chosen=i===next;
        t.classList.toggle("active",chosen);
        t.setAttribute("aria-selected",chosen?"true":"false");
      });
      views.forEach(function(panel,i){panel.classList.toggle("active",i===next)});
      track.style.transition="transform .28s cubic-bezier(.25,.8,.25,1)";
      track.style.transform=pageTransform(0);
      schedulePageSize();
    }
    tabs.forEach(function(tab,i){
      tab.setAttribute("role","tab");
      tab.addEventListener("click",function(){selectPage(i)});
    });
    view.querySelector(".homeV142Tabs").setAttribute("role","tablist");
    viewport.addEventListener("touchstart",function(e){
      if(e.touches.length!==1 || e.target.closest("input,textarea,select,[contenteditable],dialog,.homeV142Pills")){
        swipeState=null;return;
      }
      var t=e.touches[0];
      swipeState={x:t.clientX,y:t.clientY,lastX:t.clientX,lastY:t.clientY,locked:false,vertical:false,at:Date.now()};
    },{passive:true});
    viewport.addEventListener("touchmove",function(e){
      if(!swipeState || e.touches.length!==1) return;
      var t=e.touches[0],dx=t.clientX-swipeState.x,dy=t.clientY-swipeState.y;
      swipeState.lastX=t.clientX;swipeState.lastY=t.clientY;
      if(!swipeState.locked){
        if(Math.abs(dy)>10 && Math.abs(dy)>Math.abs(dx)*1.12){swipeState.vertical=true;return}
        if(Math.abs(dx)>10 && Math.abs(dx)>Math.abs(dy)*1.2)swipeState.locked=true;
      }
      if(swipeState.vertical || !swipeState.locked) return;
      if(e.cancelable)e.preventDefault();
      if((pageIndex===0&&dx>0)||(pageIndex===views.length-1&&dx<0))dx*=.22;
      dx=Math.max(-viewport.clientWidth,Math.min(viewport.clientWidth,dx));
      track.style.transition="none";
      track.style.transform=pageTransform(dx);
    },{passive:false});
    viewport.addEventListener("touchend",function(e){
      if(!swipeState)return;
      var state=swipeState;swipeState=null;
      if(!state.locked || state.vertical)return;
      var dx=state.lastX-state.x;
      var distance=Math.max(55,viewport.clientWidth*.16);
      var quick=Math.abs(dx)>36 && Date.now()-state.at<230;
      var next=pageIndex;
      if(Math.abs(dx)>distance || quick)next=pageIndex+(dx<0?1:-1);
      selectPage(next);
    },{passive:true});
    viewport.addEventListener("touchcancel",function(){swipeState=null;selectPage(pageIndex)},{passive:true});
    if(typeof ResizeObserver!=="undefined"){
      var pageResize=new ResizeObserver(schedulePageSize);
      views.forEach(function(panel){pageResize.observe(panel)});
    }
    window.addEventListener("resize",schedulePageSize,{passive:true});
    selectPage(0);

    view.addEventListener("click",function(e){
      var btn=e.target.closest("[data-a]");
      if(!btn) return;
      var a=btn.getAttribute("data-a");

      if(a==="menu"){originalMenu();return}
      if(a==="plin"){originalPlin();return}
      if(a==="account"){
        var accountIndex=parseInt(btn.getAttribute("data-account-index"),10);
        if(isFinite(accountIndex)) localStorage.setItem("cuenta_ver",String(accountIndex));
        originalAccount();return
      }
      if(a==="edit"){originalEdit();return}
      if(a==="transfer"){openOperation("transferir dinero");return}
      if(a==="services"){openOperation("pagar servicios");return}
      if(a==="recharge"){openOperation("recargar celular");return}
      if(a==="more"){openMore(btn);return}
      // Extra shortcuts call original Angular operation entries where they exist.
      if(btn.closest('#homeV142MoreDialog')) moreDialog.close();
      if(a==="withdraw"){openOperation("retirar sin tarjeta");return}
      if(a==="paycard"){openOperation("pagar tarjetas");return}
      if(a==="transport"){originalPlin();return}
      if(a==="operations"){clickFooter("operaciones");return}

      if(a==="balance"){
        var amountEls=[].slice.call(view.querySelectorAll(".homeV142Amount"));
        var eye=btn.querySelector("img");
        var hidden=btn.getAttribute("data-hidden")==="1";
        if(hidden){
          amountEls.forEach(function(amountEl){amountEl.textContent=amountEl.getAttribute("data-real")||""});
          btn.setAttribute("data-hidden","0");
          if(eye) eye.src="assets/ojo-cerrado-icon.svg";
        }else{
          amountEls.forEach(function(amountEl){amountEl.textContent="••••••••"});
          btn.setAttribute("data-hidden","1");
          if(eye) eye.src="assets/ojo-abierto-icon.svg";
        }
      }
    });

    /* Solo cambia el texto visible del footer; su lógica/ruta original queda igual */
    var foot=[].slice.call(root.querySelectorAll("app-footer .footer > div"));
    foot.forEach(function(item){
      var span=item.querySelector("span");
      if(span && norm(span)==="operaciones") span.textContent="Movimientos";
    });
  }

  var mo=new MutationObserver(build);
  mo.observe(document.documentElement,{childList:true,subtree:true});
  if(document.readyState==="loading"){
    document.addEventListener("DOMContentLoaded",build,{once:true});
  }else{
    build();
  }
})();
