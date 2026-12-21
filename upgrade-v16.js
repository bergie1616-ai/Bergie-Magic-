/* Bergie Magic v1.6 - modules complémentaires */
(() => {
'use strict';
const $ = id => document.getElementById(id);
const footer=document.querySelector('footer');
if(footer) footer.innerHTML=footer.innerHTML.replace(/Bergie Magic v1\.5/, 'Bergie Magic v1.6');
document.title='Bergie Magic v1.6';
// Multi-autocollants : le module v1.5 conserve ses commandes, et ce calque supplémentaire s'exporte.
const pc=$('photoCanvas');
if(pc && typeof drawPhoto==='function'){
 const icons=['❤️','⭐','😊','🎉','🎁','🌸','❄️','🔥','✨','🎂','😍','🦋','🌈'];
 const panel=document.createElement('div');panel.className='v16-tools';
 panel.innerHTML='<strong>✨ Plusieurs autocollants</strong><p class="v16-note">Ajoute autant d’autocollants que tu veux, puis glisse-les sur la photo. Sélectionne un autocollant pour changer sa taille ou le supprimer.</p><label>Nouvel autocollant <select id="v16Icon"></select></label><button type="button" id="v16Add">＋ Ajouter</button><button type="button" id="v16Remove">🗑 Supprimer le sélectionné</button><label>Taille du sélectionné <input type="range" id="v16Size" min="30" max="180" value="80"></label>';
 pc.before(panel);icons.forEach(i=>{const o=document.createElement('option');o.value=i;o.textContent=i;$('v16Icon').appendChild(o)});
 const ctx=pc.getContext('2d');const items=[];let selected=-1,dragging=false;
 const oldDraw=drawPhoto;
 drawPhoto=function(){oldDraw();ctx.save();ctx.textAlign='center';ctx.textBaseline='middle';items.forEach(it=>{ctx.font=it.size+'px system-ui';ctx.fillText(it.icon,it.x,it.y)});ctx.restore()};
 $('v16Add').onclick=()=>{items.push({icon:$('v16Icon').value,x:360,y:350,size:80});selected=items.length-1;$('v16Size').value=80;drawPhoto()};
 $('v16Remove').onclick=()=>{if(selected>=0){items.splice(selected,1);selected=-1;drawPhoto()}};
 $('v16Size').oninput=()=>{if(selected>=0){items[selected].size=Number($('v16Size').value);drawPhoto()}};
 const coords=e=>{const r=pc.getBoundingClientRect();return {x:(e.clientX-r.left)*720/r.width,y:(e.clientY-r.top)*720/r.height}};
 pc.addEventListener('pointerdown',e=>{const p=coords(e);for(let i=items.length-1;i>=0;i--){const it=items[i];if(Math.hypot(p.x-it.x,p.y-it.y)<Math.max(35,it.size*.7)){selected=i;dragging=true;$('v16Size').value=it.size;pc.setPointerCapture(e.pointerId);e.stopImmediatePropagation();e.preventDefault();return}}},true);
 pc.addEventListener('pointermove',e=>{if(!dragging||selected<0)return;const p=coords(e);items[selected].x=Math.max(10,Math.min(710,p.x));items[selected].y=Math.max(10,Math.min(710,p.y));drawPhoto();e.preventDefault()},true);
 ['pointerup','pointercancel','lostpointercapture'].forEach(n=>pc.addEventListener(n,()=>{dragging=false},true));
 drawPhoto();
}
// Fond photo : ajoute une image sur le canevas avant les animations v1.5.
const vc=$('videoCanvas');let background=null,backgroundUrl=null;
if(vc && typeof drawVideo==='function'){
 const panel=document.createElement('div');panel.className='v16-tools';
 panel.innerHTML='<strong>🖼️ Arrière-plan personnel</strong><label>Photo pour la vidéo <input id="v16VideoPhoto" type="file" accept="image/*"></label><button type="button" id="v16ClearPhoto">Retirer la photo</button><p class="v16-note">La photo apparaît derrière les animations et le message.</p>';
 vc.before(panel);
 const oldDraw=drawVideo,ctx=vc.getContext('2d');
 drawVideo=function(t=0){oldDraw(t);if(!background)return;ctx.save();ctx.globalAlpha=.88;const s=Math.max(720/background.width,720/background.height),w=background.width*s,h=background.height*s;ctx.globalCompositeOperation='destination-over';ctx.drawImage(background,(720-w)/2,(720-h)/2,w,h);ctx.restore()};
 // Le fond doit remplacer le dégradé initial : redessiner la photo sous les éléments par composition
 drawVideo=function(t=0){oldDraw(t);if(!background)return;const image=ctx.getImageData(0,0,720,720);ctx.save();const s=Math.max(720/background.width,720/background.height),w=background.width*s,h=background.height*s;ctx.drawImage(background,(720-w)/2,(720-h)/2,w,h);ctx.globalAlpha=.70;ctx.drawImage((()=>{const c=document.createElement('canvas');c.width=720;c.height=720;c.getContext('2d').putImageData(image,0,0);return c})(),0,0);ctx.restore()};
 $('v16VideoPhoto').onchange=e=>{const f=e.target.files[0];if(!f)return;if(!f.type.startsWith('image/'))return;const url=URL.createObjectURL(f),im=new Image();im.onload=()=>{if(backgroundUrl)URL.revokeObjectURL(backgroundUrl);backgroundUrl=url;background=im;drawVideo()};im.onerror=()=>URL.revokeObjectURL(url);im.src=url};
 $('v16ClearPhoto').onclick=()=>{background=null;if(backgroundUrl)URL.revokeObjectURL(backgroundUrl);backgroundUrl=null;$('v16VideoPhoto').value='';drawVideo()};
}
// Musique : audio local joué pendant l'aperçu. Export avec piste audio quand Web Audio est disponible.
if(vc && $('recordVideo')){
 const panel=document.createElement('div');panel.className='v16-tools';
 panel.innerHTML='<strong>🎵 Musique personnelle</strong><label>Choisir un fichier audio <input type="file" accept="audio/*" id="v16Music"></label><label>Volume <input type="range" min="0" max="100" value="55" id="v16Volume"></label><p class="v16-note" id="v16MusicStatus">Choisis un fichier MP3, M4A ou autre audio compatible. L’export avec musique dépend du navigateur.</p>';
 vc.before(panel);
 let audioUrl=null,sharedAudioContext=null,sharedAudioSource=null;const audio=new Audio();audio.preload='auto';
 $('v16Music').onchange=e=>{const f=e.target.files[0];if(audioUrl)URL.revokeObjectURL(audioUrl);audioUrl=f?URL.createObjectURL(f):null;audio.src=audioUrl||'';audio.volume=Number($('v16Volume').value)/100;$('v16MusicStatus').textContent=f?'Musique : '+f.name:'Aucune musique choisie.'};
 $('v16Volume').oninput=()=>audio.volume=Number($('v16Volume').value)/100;
 $('previewVideo').addEventListener('click',()=>{if(!audioUrl)return;if(audio.paused){audio.currentTime=0;audio.play().catch(()=>{})}else audio.pause()},true);
 document.querySelectorAll('[data-tab]').forEach(b=>b.addEventListener('click',()=>audio.pause()));
 $('recordVideo').addEventListener('click',async e=>{
  if(!audioUrl)return;
  e.stopImmediatePropagation();e.preventDefault();
  const status=$('videoStatus'),button=$('recordVideo'),preview=$('previewVideo');
  if(!vc.captureStream||!window.MediaRecorder||!window.AudioContext){status.textContent='Export avec musique non pris en charge par ce navigateur.';return}
  const mime=['video/webm;codecs=vp9,opus','video/webm;codecs=vp8,opus','video/webm'].find(m=>MediaRecorder.isTypeSupported(m));
  if(!mime){status.textContent='Export avec musique non pris en charge.';return}
  let context,stream,rec,source;
  button.disabled=true;preview.disabled=true;
  try{
   if(typeof stopPreview==='function')stopPreview();
   context=sharedAudioContext||(sharedAudioContext=new AudioContext());await context.resume();const dest=context.createMediaStreamDestination();
   // Source MediaElement unique pour cet élément audio
   source=sharedAudioSource||(sharedAudioSource=context.createMediaElementSource(audio));
   const gain=context.createGain();gain.gain.value=Number($('v16Volume').value)/100;source.connect(gain);gain.connect(dest);
   stream=vc.captureStream(30);const tracks=[...stream.getVideoTracks(),...dest.stream.getAudioTracks()];
   const mixed=new MediaStream(tracks),chunks=[];
   rec=new MediaRecorder(mixed,{mimeType:mime});
   const finished=new Promise((resolve,reject)=>{rec.onstop=resolve;rec.onerror=reject});
   rec.ondataavailable=x=>{if(x.data.size)chunks.push(x.data)};
   audio.currentTime=0;audio.loop=true;await audio.play();rec.start();
   status.textContent='Création de la vidéo avec musique…';
   const ok=await animateFor(Number($('videoDuration').value)*1000);if(!ok)throw new Error('Interrompu');
   rec.stop();await finished;const blob=new Blob(chunks,{type:mime});if(!blob.size)throw new Error('Vidéo vide');
   lastVideoBlob=blob;$('shareVideo').disabled=false;downloadBlob(blob,'bergie-magic-video-musique.webm');status.textContent='Vidéo avec musique créée !';
  }catch(err){status.textContent='Export avec musique impossible : '+err.message;if(rec&&rec.state!=='inactive')rec.stop()}
  finally{audio.pause();audio.loop=false;if(stream)stream.getTracks().forEach(t=>t.stop());button.disabled=false;preview.disabled=false}
 },true);
}
// Nouvelles cartes thématiques, avec libellés repris par les rendus existants.
const themes=$('cardTheme');
if(themes && typeof labels==='object'){
 const extra=[['christmasfun','🎅 Noël rigolo','Ho ho ho, surprise ! 🎅'],['goodluck','🍀 Bonne chance','Bonne chance ! 🍀'],['missyou','💌 Tu me manques','Tu me manques ! 💌'],['weekend','😎 Bon week-end','Bon week-end ! 😎'],['partyfun','🥳 On fait la fête','Place à la fête ! 🥳'],['hug','🤗 Gros câlin','Un gros câlin pour toi ! 🤗']];
 extra.forEach(([key,name,label])=>{const opt=document.createElement('option');opt.value=key;opt.textContent=name;themes.appendChild(opt);labels[key]=label});
}
})();
