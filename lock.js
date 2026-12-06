(() => {
  const $=id=>document.getElementById(id);
  const qrBox=$('bos-qr'),status=$('lock-status'),hint=$('qr-hint'),button=$('new-qr');
  let token=null,poll=null,expiry=null;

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
  function clearQr(){qrBox.replaceChildren();}

  async function readJson(response, endpoint){
    const text=await response.text();
    let data;
    try{data=JSON.parse(text);}
    catch(_){
      const looksLikeHtml=/^\s*</.test(text);
      if(looksLikeHtml){
        throw new Error('BOS API yanıt vermiyor; HTML hata sayfası geldi. GitHub Pages veya basit http.server kullanma. APPLE klasöründe ./start.sh komutunu çalıştır ve http://127.0.0.1:8765/index.html adresini aç.');
      }
      throw new Error(endpoint+' yanıtı geçerli JSON değil. Sunucu dosyalarını güncelle ve ./start.sh ile yeniden başlat.');
    }
    if(!response.ok)throw new Error(data.message||data.error||endpoint+' isteği başarısız (HTTP '+response.status+').');
    return data;
  }

  async function createQr(){
    clearInterval(poll);clearTimeout(expiry);token=null;clearQr();
    message('BOS sunucusu kontrol ediliyor…');button.disabled=true;
    try{
      if(typeof window.QRCode!=='function')throw new Error('Yerel QR kütüphanesi yüklenemedi. qrcode.min.js dosyasını APPLE klasöründe kontrol et.');
      const healthResponse=await fetch('./api/health',{cache:'no-store'});
      const health=await readJson(healthResponse,'/api/health');
      if(health.app!=='BOS')throw new Error('Bu adres BOS sunucusuna ait değil. ./start.sh komutunu çalıştır.');
      message('Yeni telefon bağlantısı oluşturuluyor…');
      const response=await fetch('./api/start',{
        method:'POST',headers:{'Content-Type':'application/json'},cache:'no-store',body:'{}'
      });
      const data=await readJson(response,'/api/start');
      if(!data.phoneUrl||!data.token)throw new Error('BOS sunucusu QR bağlantısı üretmedi.');
      token=data.token;
      new QRCode(qrBox,{
        text:data.phoneUrl,width:280,height:280,
        colorDark:'#101827',colorLight:'#ffffff',
        correctLevel:QRCode.CorrectLevel.H
      });
      hint.textContent='Telefon bağlantısı: '+data.phoneUrl;
      message('Telefon onayı bekleniyor…');
      poll=setInterval(checkStatus,1000);
      expiry=setTimeout(()=>{
        if(token){clearInterval(poll);token=null;clearQr();message('QR kodun süresi doldu. Yeni QR oluştur.','error');}
      },data.expiresIn*1000);
    }catch(error){
      clearQr();message(error.message,'error');
      hint.textContent='Doğru başlatma: APPLE klasöründe ./start.sh';
    }finally{button.disabled=false;}
  }

  async function checkStatus(){
    if(!token)return;
    try{
      const response=await fetch('./api/status?token='+encodeURIComponent(token),{cache:'no-store'});
      const data=await readJson(response,'/api/status');
      if(data.state==='approved'){
        clearInterval(poll);clearTimeout(expiry);token=null;
        message('✓ Giriş onaylandı. BOS açılıyor…','success');
        setTimeout(()=>location.replace('./index1.html'),450);
      }else if(data.state==='expired'){
        clearInterval(poll);token=null;clearQr();
        message('Bağlantının süresi doldu. Yeni QR oluştur.','error');
      }
    }catch(error){
      clearInterval(poll);message(error.message,'error');
    }
  }

  button.addEventListener('click',createQr);
  createQr();
})();
