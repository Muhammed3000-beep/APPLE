(() => {
  const menuButton=document.getElementById('menu-toggle');
  const nav=document.querySelector('.desktop-nav');
  const toast=document.getElementById('toast');
  const copyButton=document.getElementById('copy-command');
  const command='git clone https://github.com/Muhammed3000-beep/APPLE.git';

  document.getElementById('year').textContent=new Date().getFullYear();

  if(menuButton && nav){
    menuButton.addEventListener('click',()=>{
      const open=nav.classList.toggle('open');
      menuButton.setAttribute('aria-expanded',String(open));
      menuButton.setAttribute('aria-label',open?'Menüyü kapat':'Menüyü aç');
    });
    nav.querySelectorAll('a').forEach(link=>link.addEventListener('click',()=>{
      nav.classList.remove('open');
      menuButton.setAttribute('aria-expanded','false');
    }));
  }

  if('IntersectionObserver' in window){
    const observer=new IntersectionObserver(entries=>{
      entries.forEach(entry=>{
        if(entry.isIntersecting){
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    },{threshold:.12,rootMargin:'0px 0px -35px 0px'});
    document.querySelectorAll('.reveal').forEach(el=>observer.observe(el));
  }else{
    document.querySelectorAll('.reveal').forEach(el=>el.classList.add('visible'));
  }

  let toastTimer;
  function showToast(message){
    toast.textContent=message;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer=setTimeout(()=>toast.classList.remove('show'),2200);
  }

  if(copyButton){
    copyButton.addEventListener('click',async()=>{
      try{
        await navigator.clipboard.writeText(command);
        copyButton.textContent='KOPYALANDI';
        showToast('Kurulum komutu panoya kopyalandı.');
        setTimeout(()=>copyButton.textContent='KOPYALA',1800);
      }catch(_){
        showToast('Kopyalama desteklenmiyor. Komutu seçerek kopyalayabilirsin.');
      }
    });
  }
})();