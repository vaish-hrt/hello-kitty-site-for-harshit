// helper that tries to load images in order; sets the element.src once found
function resolveImageForElement(elName, imgEl, candidates, cb){
// candidates: array of filenames to try in order
let i = 0;
function tryNext(){
if(i >= candidates.length){
if(cb) cb(false);
return;
}
const url = candidates[i++];
const test = new Image();
test.onload = function(){
imgEl.src = url;
if(cb) cb(true, url);
};
test.onerror = function(){
tryNext();
};
test.src = url + '?v=1'; // cache-bust just in case
}
tryNext();
}

document.addEventListener('DOMContentLoaded', function() {
// --- 1) set audio (music.mp3 if present)
const audio = document.getElementById('bg');
// do a quick check by creating an audio element and trying to load the file
(function setAudio(){
const test = new Audio();
test.src = 'music.mp3';
test.addEventListener('canplaythrough', ()=> {
// file exists and is playable -> set original audio's src
audio.src = 'music.mp3';
});
test.addEventListener('error', ()=> {
// no music file found — leave audio empty
// console.log('No music.mp3 found or blocked');
});
// attempt to load (will cause a network check)
test.load();
})();

// --- 2) resolve background file (bg.png, bg.jpeg, bg.jpg)
(function setBackground(){
const candidates = ['bg.png', 'bg.jpeg', 'bg.jpg'];
let idx = 0;
function tryNext(){
if(idx >= candidates.length) return;
const url = candidates[idx++];
const img = new Image();
img.onload = function(){
document.body.style.backgroundImage = `url("${url}")`;
document.body.style.backgroundSize = 'cover';
document.body.style.backgroundPosition = 'center';
};
img.onerror = tryNext;
img.src = url;
}
tryNext();
})();

// --- 3) Resolve all <img data-name="..."> elements to correct file extension
const imgElements = document.querySelectorAll('img[data-name]');
imgElements.forEach(el=>{
const name = el.getAttribute('data-name'); // like "img1" or "special"
const candidates = [name + '.png', name + '.jpeg', name + '.jpg'];
resolveImageForElement(name, el, candidates, function(found, url){
if(!found){
// leave blank — browser will show missing icon; optionally set a tiny placeholder
el.alt = 'image missing';
}
});
});

// --- 4) Music play/pause toggle button (main.html)
const musicBtn = document.getElementById('musicBtn');
if(musicBtn && audio){
musicBtn.addEventListener('click', function(){
if(!audio.src || audio.src.length === 0){ alert('No music.mp3 found in the folder'); return; }
if(audio.paused){
audio.play().then(()=> musicBtn.textContent = '🔊 Pause music').catch(()=> alert('Play blocked — tap anywhere to allow audio.'));
} else {
audio.pause();
musicBtn.textContent = '🎵 Play/Pause music';
}
});
}

// --- 5) card flip handlers (toggle revealed)
document.querySelectorAll('.card').forEach(card=>{
const inner = card.querySelector('.card-inner');
card.addEventListener('click', function(){
inner.classList.toggle('revealed');
});
});

// --- 6) navigation: open special
const openSpecial = document.getElementById('openSpecial');
if(openSpecial) openSpecial.addEventListener('click', ()=> window.location.href = 'special.html');

// --- 7) small helper: resume music if audio started on previous page (single-tab navigation usually preserves it)
// When landing on a page, if audio has src but is paused and user previously clicked, we do nothing. Browsers preserve playback across navigation in most cases, if not, user can press Play.
});