(() => {
  const $=id=>document.getElementById(id);
  const canvas=$('bos-qr'),status=$('lock-status'),hint=$('qr-hint'),button=$('new-qr');
  let token=null,poll=null,expiry=null;
  function clock(){
    const now=new Date();
    $('lock-clock').textContent=now.toLocaleTimeString('tr-TR',{hour:'2-digit',minute:'2-digit'});
    $('lock-date').textContent=now.toLocaleDateString('tr-TR',{weekday:'long',day:'numeric',month:'long',year:'numeric'});
  }
  clock();setInterval(clock,1000);
  function message(text,kind=''){status.textContent=text;status.className='status-line '+kind;}
  async function createQr(){
    clearInterval(poll);clearTimeout(expiry);token=null;
    canvas.width=280;canvas.height=280;
    message('Yeni telefon bağlantısı oluşturuluyor…');button.disabled=true;
    try{
      if(!window.QRCode)throw new Error('QR kütüphanesi yüklenemedi. İnternet bağlantısını kontrol et.');
      const response=await fetch('./api/start',{method:'POST',headers:{'Content-Type':'application/json'},cache:'no-store',body:'{}'});
      const data=await response.json();
      if(!response.ok)throw new Error(data.message||'BOS sunucusuna ulaşılamadı.');
      token=data.token;
      await QRCode.toCanvas(canvas,data.phoneUrl,{width:280,margin:2,errorCorrectionLevel:'H',color:{dark:'#101827',light:'#ffffff'}});
      hint.textContent='Telefon bağlantısı: '+data.phoneUrl;
      message('Telefon onayı bekleniyor…');
      poll=setInterval(checkStatus,1000);
      expiry=setTimeout(()=>{if(token){clearInterval(poll);token=null;message('QR kodun süresi doldu. Yeni QR oluştur.','error');}},data.expiresIn*1000);
    }catch(error){message(error.message,'error');hint.textContent='Sunucunun çalıştığını ve bilgisayar ile telefonun aynı Wi-Fi ağında olduğunu kontrol et.';}
    finally{button.disabled=false;}
  }
  async function checkStatus(){
    if(!token)return;
    try{
      const response=await fetch('./api/status?token='+encodeURIComponent(token),{cache:'no-store'});
      const data=await response.json();
      if(data.state==='approved'){
        clearInterval(poll);clearTimeout(expiry);token=null;
        message('✓ Giriş onaylandı. BOS açılıyor…','success');
        setTimeout(()=>location.replace('./index1.html'),450);
      }else if(data.state==='expired'){
        clearInterval(poll);token=null;message('Bağlantının süresi doldu. Yeni QR oluştur.','error');
      }
    }catch(error){message('Sunucu bağlantısı kesildi. Sayfayı yenileyip tekrar dene.','error');}
  }
  button.addEventListener('click',createQr);
  createQr();
})();
