/* Bergie Magic v1.5 : améliorations progressives, sans remplacer les fonctions existantes. */
(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const version = '3.2';
  const footer = document.querySelector('footer');
  if (footer) footer.innerHTML = footer.innerHTML.replace(/Bergie Magic v1\.4/, 'Bergie Magic v' + version);
  document.title = 'Bergie Magic v' + version;

  // Vérification explicite, avec possibilité de recharger après mise à jour.
  const bar = document.createElement('section');
  bar.className = 'update-v15';
  bar.innerHTML = '<button id="checkUpdateV15" type="button">🔄 Vérifier les mises à jour</button><p id="updateStatusV15" role="status" aria-live="polite"></p>';
  (document.querySelector('main') || document.body).appendChild(bar);
  const updateButton = $('checkUpdateV15');
  updateButton.addEventListener('click', async () => {
    const status = $('updateStatusV15');
    updateButton.disabled = true;
    status.textContent = 'Vérification en cours…';
    try {
      if (!navigator.onLine) throw new Error('Aucune connexion Internet.');
      if ('serviceWorker' in navigator) {
        const reg = await navigator.serviceWorker.getRegistration();
        if (reg) await reg.update();
      }
      const response = await fetch('./index.html?_check=' + Date.now(), {cache:'no-store'});
      if (!response.ok) throw new Error('Le serveur ne répond pas.');
      const html = await response.text();
      const remote = html.match(/Bergie Magic v(\d+(?:\.\d+)*)/);
      if (remote && remote[1] !== version) {
        status.textContent = 'Version ' + remote[1] + ' disponible. Appuie sur Recharger.';
        updateButton.textContent = '↻ Recharger la nouvelle version';
        updateButton.disabled = false;
        updateButton.onclick = () => location.reload();
        return;
      }
      status.textContent = 'Vérification terminée. Tu utilises Bergie Magic v' + version + '.';
    } catch (err) {
      status.textContent = 'Impossible de vérifier : ' + err.message;
    } finally { updateButton.disabled = false; }
  });

  // Sticker libre : le dessin d'origine est préservé, mais son sticker fixe est remplacé.
  const canvas = $('photoCanvas'), stickerSelect = $('photoSticker');
  if (canvas && stickerSelect && typeof drawPhoto === 'function') {
    const hint = document.createElement('p');
    hint.className = 'v15-hint';
    hint.textContent = 'Autocollant : glisse-le avec le doigt. Ajuste sa taille avec le curseur.';
    canvas.before(hint);
    const label = document.createElement('label');
    label.textContent = 'Taille de l’autocollant';
    const sizeInput = document.createElement('input');
    sizeInput.type = 'range'; sizeInput.min = '35'; sizeInput.max = '180';
    sizeInput.value = '78'; sizeInput.step = '5';
    label.appendChild(sizeInput); canvas.before(label);
    const icons = {heart:'❤️',star:'⭐',smile:'😊',party:'🎉',gift:'🎁',flower:'🌸',snow:'❄️',fire:'🔥',magic:'✨',cake:'🎂',love:'😍'};
    const ctx = canvas.getContext('2d');
    const sticker = {x:615,y:100,size:78};
    const originalDraw = drawPhoto;
    drawPhoto = function () {
      const selected = stickerSelect.value;
      // Masquer le sticker fixe dans le rendu v1.4 sans toucher au reste de la photo.
      stickerSelect.value = 'none';
      try { originalDraw(); } finally { stickerSelect.value = selected; }
      if (icons[selected]) {
        ctx.save(); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.font = sticker.size + 'px system-ui';
        ctx.fillText(icons[selected],sticker.x,sticker.y); ctx.restore();
      }
    };
    let dragging = false;
    canvas.style.touchAction = 'none';
    canvas.addEventListener('pointerdown', e => {
      if (stickerSelect.value === 'none') return;
      const r=canvas.getBoundingClientRect(), x=(e.clientX-r.left)*720/r.width, y=(e.clientY-r.top)*720/r.height;
      if (Math.hypot(x-sticker.x,y-sticker.y) > Math.max(60,sticker.size)) return;
      dragging=true; canvas.setPointerCapture(e.pointerId);
      e.stopImmediatePropagation(); e.preventDefault();
    }, true);
    canvas.addEventListener('pointermove', e => {
      if (!dragging) return;
      const r=canvas.getBoundingClientRect();
      sticker.x=Math.max(20,Math.min(700,(e.clientX-r.left)*720/r.width));
      sticker.y=Math.max(20,Math.min(700,(e.clientY-r.top)*720/r.height));
      drawPhoto(); e.preventDefault();
    }, true);
    ['pointerup','pointercancel','lostpointercapture'].forEach(name=>canvas.addEventListener(name,()=>{dragging=false},true));
    sizeInput.addEventListener('input',()=>{sticker.size=Number(sizeInput.value);drawPhoto()});
    stickerSelect.addEventListener('input',()=>{drawPhoto()});
    drawPhoto();
  }

  // Nouveaux effets vidéo, superposés à l'animation v1.4.
  const videoEffects = $('videoEffect');
  if (videoEffects && typeof drawVideo === 'function') {
    const extra = [
      ['comets15','☄️ Comètes'],['twinkle15','🌟 Scintillement'],
      ['orbits15','🪐 Orbites'],['aurora15','🌌 Aurore'],
      ['diamonds15','💎 Diamants'],['ribbons15','🎀 Rubans']
    ];
    extra.forEach(([value,label])=>{const opt=document.createElement('option');opt.value=value;opt.textContent=label;videoEffects.appendChild(opt)});
    const originalVideo=drawVideo, ctx=$('videoCanvas').getContext('2d');
    drawVideo=function(t=0){
      const effect=videoEffects.value;
      if (!extra.some(([v])=>v===effect)) return originalVideo(t);
      videoEffects.value='stars';
      try {originalVideo(t)} finally {videoEffects.value=effect}
      const sec=t/1000;
      ctx.save();ctx.lineWidth=3;
      for(let i=0;i<24;i++){
        const a=i*2.39996+sec*(effect==='orbits15'?.6:.18);
        const radius=80+(i%7)*38;
        const x=360+Math.cos(a)*radius,y=360+Math.sin(a)*radius;
        ctx.globalAlpha=.4+.6*Math.abs(Math.sin(sec*2+i));
        ctx.fillStyle=['#ffe6a4','#ffb2dd','#a6eaff'][i%3];
        ctx.strokeStyle=ctx.fillStyle;
        if(effect==='comets15'){
          ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x-38*Math.cos(a+.5),y-38*Math.sin(a+.5));ctx.stroke();
          ctx.beginPath();ctx.arc(x,y,4,0,Math.PI*2);ctx.fill();
        }else if(effect==='ribbons15'){
          ctx.beginPath();ctx.ellipse(x,y,18,6,a,0,Math.PI*2);ctx.stroke();
        }else if(effect==='aurora15'){
          ctx.globalAlpha=.12;ctx.fillRect((i*37+sec*15)%720,0,15,720);
        }else{
          ctx.font=(effect==='diamonds15'?25:18)+'px system-ui';
          ctx.textAlign='center';ctx.fillText(effect==='diamonds15'?'◆':'✦',x,y);
        }
      }
      ctx.restore();
    };
    videoEffects.addEventListener('change',()=>drawVideo());
    drawVideo();
  }
})();
