(() => {
  const $=id=>document.getElementById(id);
  const qrBox=$('bos-qr'),status=$('lock-status'),hint=$('qr-hint'),button=$('new-qr');
  let token=null,poll=null,expiry=null,qrInstance=null;

  function clock(){
    const now=new Date();
    $('lock-clock').textContent=now.toLocaleTimeString('tr-TR',{hour:'2-digit',minute:'2-digit'});
    $('lock-date').textContent=now.toLocaleDateString('tr-TR',{weekday:'long',day:'numeric',month:'long',year:'numeric'});
  }
  clock();setInterval(clock,1000);

  function message(text,kind=''){
    status.textContent=text;
    status.className='status-line '+kind;
  }

  function clearQr(){
    qrBox.replaceChildren();
    qrInstance=null;
  }

  function renderQr(url){
    if(typeof window.QRCode!=='function'){
      throw new Error('Yerel QR kütüphanesi bulunamadı. APPLE klasöründeki qrcode.min.js dosyasını kontrol et.');
    }
    clearQr();
    qrInstance=new QRCode(qrBox,{
      text:url,
      width:280,
      height:280,
      colorDark:'#101827',
      colorLight:'#ffffff',
      correctLevel:QRCode.CorrectLevel.H
    });
  }

  async function createQr(){
    clearInterval(poll);
    clearTimeout(expiry);
    token=null;
    clearQr();
    message('Yeni telefon bağlantısı oluşturuluyor…');
    button.disabled=true;

    try{
      const response=await fetch('./api/start',{
        method:'POST',
        headers:{'Content-Type':'application/json'},
        cache:'no-store',
        body:'{}'
      });
      const data=await response.json();
      if(!response.ok)throw new Error(data.message||'BOS sunucusuna ulaşılamadı.');
      if(!data.phoneUrl||!data.token)throw new Error('Sunucudan geçerli QR bağlantısı alınamadı.');

      token=data.token;
      renderQr(data.phoneUrl);
      hint.textContent='Telefon bağlantısı: '+data.phoneUrl;
      message('Telefon onayı bekleniyor…');
      poll=setInterval(checkStatus,1000);
      expiry=setTimeout(()=>{
        if(token){
          clearInterval(poll);
          token=null;
          clearQr();
          message('QR kodun süresi doldu. Yeni QR oluştur.','error');
        }
      },data.expiresIn*1000);
    }catch(error){
      clearQr();
      message(error.message,'error');
      hint.textContent='Sunucunun çalıştığını ve telefon ile bilgisayarın aynı Wi-Fi ağında olduğunu kontrol et.';
    }finally{
      button.disabled=false;
    }
  }

  async function checkStatus(){
    if(!token)return;
    try{
      const response=await fetch('./api/status?token='+encodeURIComponent(token),{cache:'no-store'});
      const data=await response.json();
      if(data.state==='approved'){
        clearInterval(poll);
        clearTimeout(expiry);
        token=null;
        message('✓ Giriş onaylandı. BOS açılıyor…','success');
        setTimeout(()=>location.replace('./index1.html'),450);
      }else if(data.state==='expired'){
        clearInterval(poll);
        token=null;
        clearQr();
        message('Bağlantının süresi doldu. Yeni QR oluştur.','error');
      }
    }catch(error){
      message('Sunucu bağlantısı kesildi. Sayfayı yenileyip tekrar dene.','error');
    }
  }

  button.addEventListener('click',createQr);
  createQr();
})();
