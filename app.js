const $ = (id) => document.getElementById(id);
let config = null, cameraStream = null, scanActive = false, toastTimer = null;
const pageNames = {home:'Genel Bakış',files:'Dosyalar',web:'Web',notes:'Not Defteri',calculator:'Hesap Makinesi',system:'Sistem',settings:'Ayarlar'};

async function init(){
  try { const response = await fetch('./config.json'); if(!response.ok) throw new Error('config.json okunamadı'); config = await response.json(); }
  catch(e){ const status=$('lock-status'); if(status) status.textContent = 'config.json yüklenemedi. BOS klasörünü yerel sunucudan aç.'; return; }
  const savedTheme = localStorage.getItem('bos-theme') || config.defaultTheme || 'dark';
  if(savedTheme === 'light') document.body.classList.add('light');
  updateClock(); setInterval(updateClock,1000);
  $('boot-screen').classList.add('hidden');
  if(document.body.dataset.bosPage === 'desktop'){
    $('lock-screen').classList.add('hidden');
    $('desktop').classList.remove('hidden');
    bindEvents(); updateSystem(); loadNotes(); showPage('home');
  } else {
    $('lock-screen').classList.remove('hidden');
    bindEvents(); updateSystem(); loadNotes();
  }
}
function updateClock(){
  const now = new Date();
  const time = now.toLocaleTimeString('tr-TR',{hour:'2-digit',minute:'2-digit'});
  const date = now.toLocaleDateString('tr-TR',{weekday:'long',day:'numeric',month:'long',year:'numeric'});
  const day = now.toLocaleDateString('tr-TR',{weekday:'long'}).toLocaleUpperCase('tr-TR');
  const shortDate = now.toLocaleDateString('tr-TR',{day:'2-digit',month:'2-digit',year:'numeric'});
  const lockClock = $('lock-clock');
  const lockDate = $('lock-date');
  const topClock = $('top-clock');
  const homeDay = $('home-day');
  const homeDate = $('home-date');
  if(lockClock) lockClock.textContent = time;
  if(lockDate) lockDate.textContent = date;
  if(topClock) topClock.textContent = time;
  if(homeDay) homeDay.textContent = day;
  if(homeDate) homeDate.textContent = shortDate;
}
function bindEvents(){
  $('start-scan').addEventListener('click',startScanner);
  $('show-key').addEventListener('click',()=>{location.href='./index.html';});
  document.querySelectorAll('[data-close]').forEach(b=>b.addEventListener('click',()=>closeModal(b.dataset.close)));
  document.querySelectorAll('.nav-item').forEach(b=>b.addEventListener('click',()=>showPage(b.dataset.page)));
  document.querySelectorAll('[data-open]').forEach(b=>b.addEventListener('click',()=>showPage(b.dataset.open)));
  $('lock-now').addEventListener('click',lockDesktop);
  $('settings-lock').addEventListener('click',lockDesktop);
  $('settings-show-qr').addEventListener('click',()=>{location.href='./index.html';});
  $('theme-toggle').addEventListener('click',toggleTheme);
  $('power-menu').addEventListener('click',()=>showModal('power-modal'));
  $('power-lock').addEventListener('click',()=>{closeModal('power-modal');lockDesktop();});
  $('power-reload').addEventListener('click',()=>location.reload());
  $('file-input').addEventListener('change',e=>renderFiles(e.target.files));
  $('folder-input').addEventListener('change',e=>renderFiles(e.target.files));
  $('web-form').addEventListener('submit',openWeb);
  document.querySelectorAll('[data-url]').forEach(b=>b.addEventListener('click',()=>window.open(b.dataset.url,'_blank','noopener')));
  $('note-body').addEventListener('input',saveNotes); $('note-title').addEventListener('input',saveNotes);
  $('save-note').addEventListener('click',()=>{saveNotes();toast('Not kaydedildi.');});
  $('download-note').addEventListener('click',downloadNote);
  $('export-data').addEventListener('click',exportData);
  document.querySelectorAll('[data-calc]').forEach(b=>b.addEventListener('click',()=>calcPress(b.dataset.calc)));
  $('calc-expression').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();calcPress('equals');}});
}
function showPage(name){
  if(!pageNames[name]) return;
  document.querySelectorAll('.page').forEach(p=>p.classList.remove('active'));
  $('page-'+name).classList.add('active');
  document.querySelectorAll('.nav-item').forEach(b=>b.classList.toggle('active',b.dataset.page===name));
  document.querySelectorAll('.task-app').forEach(b=>b.classList.toggle('active',b.dataset.open===name));
  $('page-title').textContent=pageNames[name];
  if(name==='system') updateSystem();
}
function showDesktop(){ $('lock-screen').classList.add('hidden'); $('desktop').classList.remove('hidden'); showPage('home'); }
function lockDesktop(){
  fetch('./api/lock',{method:'POST',headers:{'Content-Type':'application/json'},body:'{}'})
    .catch(()=>{})
    .finally(()=>{ location.href='./index.html'; });
}
function showModal(id){$(id).classList.remove('hidden');}
function closeModal(id){$(id).classList.add('hidden');if(id==='scanner-modal')stopScanner();}
function toast(message){const t=$('toast');t.textContent=message;t.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.classList.remove('show'),2400);}
async function startScanner(){
  if(!navigator.mediaDevices?.getUserMedia){$('lock-status').textContent='Bu tarayıcı kamera erişimini desteklemiyor. localhost veya HTTPS kullan.';return;}
  try{
    cameraStream=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'}},audio:false});
    $('camera-video').srcObject=cameraStream; showModal('scanner-modal'); $('scan-message').textContent='Kamera hazır. QR kodunu göster.';
    await $('camera-video').play(); scanActive=true; scanFrame();
  }catch(err){$('lock-status').textContent='Kamera açılamadı: '+(err.name==='NotAllowedError'?'kamera izni verilmedi':err.message);}
}
function stopScanner(){scanActive=false;if(cameraStream){cameraStream.getTracks().forEach(t=>t.stop());cameraStream=null;} $('camera-video').srcObject=null;}
async function scanFrame(){
  if(!scanActive)return;
  const video=$('camera-video');
  if(video.readyState>=2){
    let decoded=null;
    if('BarcodeDetector' in window){
      try{const detector=new BarcodeDetector({formats:['qr_code']});const codes=await detector.detect(video);if(codes.length)decoded=codes[0].rawValue;}catch(e){}
    }
    if(!decoded && typeof window.jsQR==='function'){
      const canvas=scanFrame.canvas||(scanFrame.canvas=document.createElement('canvas'));
      const ctx=canvas.getContext('2d',{willReadFrequently:true});canvas.width=video.videoWidth;canvas.height=video.videoHeight;ctx.drawImage(video,0,0,canvas.width,canvas.height);
      const pixels=ctx.getImageData(0,0,canvas.width,canvas.height);const result=jsQR(pixels.data,pixels.width,pixels.height,{inversionAttempts:'dontInvert'});if(result)decoded=result.data;
    }
    if(decoded){
      $('scan-message').textContent='BOS girişi telefon üzerinden onaylanır. Bilgisayardaki QR kodu telefonunla okut.';
    }
  }
  if(scanActive)setTimeout(scanFrame,180);
}
function renderFiles(fileList){
  const files=Array.from(fileList||[]);const list=$('file-list');
  if(!files.length)return;
  list.classList.remove('empty-state');list.innerHTML='';
  $('file-count').textContent=files.length+' dosya';
  files.forEach(file=>{
    const row=document.createElement('div');row.className='file-row';
    const symbol=document.createElement('div');symbol.className='file-symbol';symbol.textContent=file.type.startsWith('image/')?'▧':'▤';
    const info=document.createElement('div');info.style.flex='1';
    const name=document.createElement('strong');name.textContent=file.webkitRelativePath||file.name;
    const meta=document.createElement('small');meta.textContent=formatBytes(file.size)+' · '+(file.type||'Dosya');info.append(name,meta);
    const open=document.createElement('button');open.className='secondary-btn';open.textContent='Aç';open.style.padding='8px 12px';open.addEventListener('click',()=>{const url=URL.createObjectURL(file);const w=window.open(url,'_blank','noopener');if(!w)toast('Tarayıcı açılır pencereyi engelledi.');setTimeout(()=>URL.revokeObjectURL(url),60000);});
    row.append(symbol,info,open);list.append(row);
  });
}
function formatBytes(n){if(n<1024)return n+' B';if(n<1048576)return (n/1024).toFixed(1)+' KB';return (n/1048576).toFixed(1)+' MB';}
function openWeb(e){e.preventDefault();let value=$('web-url').value.trim();if(!value)return;if(!/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(value)){value=value.includes('.')&&!value.includes(' ')?'https://'+value:'https://www.google.com/search?q='+encodeURIComponent(value);}try{const u=new URL(value);if(!['http:','https:'].includes(u.protocol))throw new Error();window.open(u.href,'_blank','noopener');}catch(e){toast('Geçerli bir http/https adresi gir.');}}
function saveNotes(){localStorage.setItem('bos-note-title',$('note-title').value);localStorage.setItem('bos-note-body',$('note-body').value);$('char-count').textContent=$('note-body').value.length+' karakter';$('note-count').textContent=$('note-body').value.length;$('save-state').textContent='Kaydedildi · '+new Date().toLocaleTimeString('tr-TR');}
function loadNotes(){$('note-title').value=localStorage.getItem('bos-note-title')||'';$('note-body').value=localStorage.getItem('bos-note-body')||'';$('char-count').textContent=$('note-body').value.length+' karakter';$('note-count').textContent=$('note-body').value.length;}
function downloadNote(){const text=($('note-title').value||'BOS Notu')+'\n\n'+$('note-body').value;downloadBlob(text,'BOS-Not.txt','text/plain;charset=utf-8');}
function exportData(){const data={app:'BOS',version:config.version,exportedAt:new Date().toISOString(),theme:localStorage.getItem('bos-theme')||'dark',noteTitle:$('note-title').value,noteBody:$('note-body').value};downloadBlob(JSON.stringify(data,null,2),'BOS-veriler.json','application/json');}
function downloadBlob(content,name,type){const blob=new Blob([content],{type});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download=name;a.click();URL.revokeObjectURL(url);}
function toggleTheme(){document.body.classList.toggle('light');localStorage.setItem('bos-theme',document.body.classList.contains('light')?'light':'dark');toast('Tema güncellendi.');}
function updateSystem(){
  const items=[['Platform',navigator.platform||'Bilinmiyor'],['Tarayıcı',navigator.userAgent],['Dil',navigator.language],['Ekran',screen.width+' × '+screen.height],['Pencere',window.innerWidth+' × '+window.innerHeight],['Bağlantı',navigator.onLine?'Çevrimiçi':'Çevrimdışı'],['Çerezler',navigator.cookieEnabled?'Etkin':'Devre dışı'],['Saat dilimi',Intl.DateTimeFormat().resolvedOptions().timeZone]];
  $('system-info').innerHTML='';items.forEach(([label,value])=>{const card=document.createElement('div');card.className='info-card';const small=document.createElement('small');small.textContent=label.toUpperCase();const strong=document.createElement('strong');strong.textContent=value;card.append(small,strong);$('system-info').append(card);});
  $('network-label').textContent=navigator.onLine?'Çevrimiçi':'Çevrimdışı';$('home-status').textContent=navigator.onLine?'Her şey yolunda':'İnternet bağlantısı yok';
}
window.addEventListener('online',updateSystem);window.addEventListener('offline',updateSystem);
// Safe arithmetic parser: accepts only numbers, parentheses and arithmetic operators.
function evaluateMath(source){
  const s=source.replaceAll('×','*').replaceAll('÷','/').replaceAll('−','-').replace(/\s+/g,'');let i=0;
  function expr(){let v=term();while(s[i]==='+'||s[i]==='-'){const op=s[i++];const r=term();v=op==='+'?v+r:v-r;}return v;}
  function term(){let v=factor();while(s[i]==='*'||s[i]==='/'){const op=s[i++];const r=factor();if(op==='/'&&r===0)throw Error('Sıfıra bölünemez');v=op==='*'?v*r:v/r;}return v;}
  function factor(){if(s[i]==='+'){i++;return factor();}if(s[i]==='-'){i++;return -factor();}if(s[i]==='('){i++;const v=expr();if(s[i++]!==')')throw Error('Parantez hatası');return v;}const start=i;while(/[0-9.]/.test(s[i]||''))i++;if(start===i)throw Error('Geçersiz işlem');const n=Number(s.slice(start,i));if(!Number.isFinite(n))throw Error('Sayı hatası');return n;}
  if(!s)throw Error('İşlem gir');const value=expr();if(i!==s.length||!Number.isFinite(value))throw Error('İşlem geçersiz');return value;
}
function calcPress(key){const input=$('calc-expression');if(key==='clear'){input.value='';$('calc-result').textContent='Sonuç burada görünecek';return;}if(key==='equals'){try{$('calc-result').textContent='= '+evaluateMath(input.value);}catch(e){$('calc-result').textContent=e.message;}return;}input.value+=key;}
init();
