/* Accessibility button and menu, shared by all pages. No outside services.
   Choices are kept in this browser only. Loaded in <head> so they apply before the page shows. */
(function(){
  var KEY='halafim.a11y', SIZES=[100,115,130,150,175,200], root=document.documentElement, st={};
  try{ st=JSON.parse(localStorage.getItem(KEY)||'{}')||{} }catch(e){}
  if(SIZES.indexOf(st.size)===-1) st.size=100;

  function apply(){
    root.style.fontSize = st.size===100 ? '' : st.size+'%';
    if(st.contrast) root.setAttribute('data-contrast','high'); else root.removeAttribute('data-contrast');
    if(st.links) root.setAttribute('data-links','underline'); else root.removeAttribute('data-links');
  }
  function save(){ try{ localStorage.setItem(KEY,JSON.stringify(st)) }catch(e){} }

  var css=document.createElement('style');
  css.textContent=
    'html:root[data-contrast="high"]{--bg:#000;--surface:#000;--ink:#fff;--muted:#fff;--line:#fff;--edge:#fff;--field:#000;'+
      '--accent:#FFE500;--accent-ink:#000;--good:#7CFFB0;--warn:#FFC266;--tag:#FFE500;--tag-ink:#000;color-scheme:dark}'+
    'html[data-links] a{text-decoration:underline!important;text-underline-offset:3px}'+
    'body{padding-bottom:110px!important}'+
    '.ax{position:fixed;z-index:20;left:max(16px,env(safe-area-inset-left,0px));bottom:max(16px,env(safe-area-inset-bottom,0px))}'+
    '.ax [hidden]{display:none!important}'+
    '.ax-open{width:52px;height:52px;padding:0;border-radius:50%;border:2px solid #fff;background:#0A5C7A;color:#fff;cursor:pointer;display:flex;align-items:center;justify-content:center;box-shadow:0 1px 5px rgba(0,0,0,.45)}'+
    '.ax-open svg{width:32px;height:32px}'+
    '.ax button:focus-visible,.ax a:focus-visible{outline:3px solid var(--ink);outline-offset:3px}'+
    '.ax-menu{position:absolute;left:0;bottom:64px;width:min(17rem,calc(100vw - 32px));max-height:calc(100vh - 100px);max-height:calc(100dvh - 100px);overflow:auto;'+
      'background:var(--surface);color:var(--ink);border:1px solid var(--ink);border-radius:6px;padding:14px;display:flex;flex-direction:column;gap:10px;box-shadow:0 4px 18px rgba(0,0,0,.3)}'+
    '.ax-menu h2{font-size:1.15rem;margin:0}'+
    '.ax-menu p{margin:0}'+
    '.ax-menu button{font:inherit;font-weight:600;min-height:44px;padding:8px 12px;border:1px solid var(--ink);border-radius:4px;background:transparent;color:var(--ink);cursor:pointer;text-align:start}'+
    '.ax-menu button[aria-pressed=true]{background:var(--ink);color:var(--surface)}'+
    '.ax-menu button[aria-pressed=true]::after{content:" ✓"}'+
    '.ax-size{display:flex;align-items:center;gap:8px}'+
    '.ax-size button{min-width:44px;text-align:center;font-size:1.2rem}'+
    '.ax-size span{flex:1;text-align:center}'+
    '.ax-menu a{color:var(--accent);padding-block:8px}'+
    '@media (forced-colors:active){.ax-menu button[aria-pressed=true]{forced-color-adjust:none;background:Highlight;color:HighlightText}}'+
    '@media print{.ax{display:none}}';
  document.head.appendChild(css);
  apply();

  function build(){
    var box=document.createElement('div'); box.className='ax';
    box.innerHTML=
      '<button type="button" class="ax-open" aria-label="תפריט נגישות" title="נגישות" aria-expanded="false" aria-controls="ax-menu">'+
        '<svg viewBox="0 0 32 32" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">'+
        '<circle cx="16" cy="5.5" r="2.6" fill="currentColor" stroke="none"/><path d="M6 11.5l7 1.7v6L10 27.5M26 11.5l-7 1.7v6l3 8.3M13 13.2h6M13 19.2h6"/></svg></button>'+
      '<div class="ax-menu" id="ax-menu" role="group" aria-labelledby="ax-h" hidden>'+
        '<h2 id="ax-h">נגישות</h2>'+
        '<div class="ax-size" role="group" aria-label="גודל הטקסט"><button type="button" data-a="less" aria-label="הקטנת הטקסט">−</button>'+
          '<span role="status">טקסט <bdi></bdi></span><button type="button" data-a="more" aria-label="הגדלת הטקסט">+</button></div>'+
        '<button type="button" data-a="contrast">ניגודיות גבוהה</button>'+
        '<button type="button" data-a="links">קו מתחת לקישורים</button>'+
        '<button type="button" data-a="reset">איפוס ההתאמות</button>'+
        '<a href="accessibility.html">הצהרת נגישות</a>'+
      '</div>';
    var skip=document.querySelector('.skip');
    if(skip) skip.after(box); else document.body.prepend(box);
    var btn=box.querySelector('.ax-open'), menu=box.querySelector('.ax-menu');
    function q(a){ return box.querySelector('[data-a='+a+']'); }
    function show(){
      box.querySelector('bdi').textContent=st.size+'%';
      q('contrast').setAttribute('aria-pressed', st.contrast?'true':'false');
      q('links').setAttribute('aria-pressed', st.links?'true':'false');
      /* aria-disabled, not disabled: a disabled button would drop keyboard focus. */
      q('less').setAttribute('aria-disabled', st.size===SIZES[0]?'true':'false');
      q('more').setAttribute('aria-disabled', st.size===SIZES[SIZES.length-1]?'true':'false');
    }
    function toggle(open,back){
      menu.hidden=!open; btn.setAttribute('aria-expanded',open?'true':'false');
      if(!open && back) btn.focus();
    }
    btn.addEventListener('click',function(){ toggle(menu.hidden); });
    menu.addEventListener('click',function(e){
      var b=e.target.closest('button'); if(!b) return;
      var a=b.dataset.a, i=SIZES.indexOf(st.size);
      if(a==='more') st.size=SIZES[Math.min(i+1,SIZES.length-1)];
      else if(a==='less') st.size=SIZES[Math.max(i-1,0)];
      else if(a==='reset') st={size:100};
      else st[a]=!st[a];
      apply(); save(); show();
    });
    box.addEventListener('keydown',function(e){ if(e.key==='Escape' && !menu.hidden){ e.stopPropagation(); toggle(false,true); } });
    /* Close when the person moves on, so the menu never covers the field in use. */
    box.addEventListener('focusout',function(e){ if(e.relatedTarget && !box.contains(e.relatedTarget)) toggle(false); });
    document.addEventListener('click',function(e){ if(!box.contains(e.target)) toggle(false); });
    show();
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',build); else build();
})();
