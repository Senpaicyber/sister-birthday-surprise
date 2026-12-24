/* Shared birthday experience. The original projects remain untouched. */
(() => {
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const PASSCODE = '1996';
  let digits = '';
  let galleryIndex = 0;
  let opened = new Set();
  let popped = new Set();
  let candleCount = 0;
  let letterTimer;
  let countdownTimer;
  const originalMessage = 'Happy birthday to the sister who has stood beside me through every hard time. You have been my support when I needed it most, my voice of encouragement when I doubted myself, and my steady reminder that I never have to face things alone. You are the strongest sister, and I am endlessly grateful to have you. I hope this year brings back to you all the love, care, and happiness you give to everyone around you. You deserve the very best today and always. I love you so much. 💖';

  const keyGrid = $('#keys');
  for (let i = 1; i <= 9; i++) keyGrid.insertAdjacentHTML('beforeend', `<button class="key" data-key="${i}">${i}</button>`);
  keyGrid.insertAdjacentHTML('beforeend', '<button class="key action" data-action="erase">⌫</button><button class="key" data-key="0">0</button><button class="key action" data-action="submit">♥</button>');
  keyGrid.addEventListener('click', e => {
    const key = e.target.closest('[data-key],[data-action]'); if (!key) return;
    if (key.dataset.key) addDigit(key.dataset.key);
    else if (key.dataset.action === 'erase') eraseDigit();
    else submitCode();
  });
  function updateDots() { $$('.dot').forEach((dot, i) => { dot.textContent = digits[i] ? '•' : ''; dot.classList.toggle('active', i === digits.length); }); }
  function addDigit(d) { if (document.documentElement.classList.contains('date-locked')) return; if ($('#lock').classList.contains('hidden') || digits.length >= 4) return; digits += d; updateDots(); if (digits.length === 4) setTimeout(submitCode, 180); }
  function eraseDigit() { digits = digits.slice(0, -1); updateDots(); $('#feedback').textContent = ''; }
  function submitCode() {
    if (digits.length !== 4) return;
    if (digits !== PASSCODE) { $('#feedback').textContent = 'That code did not work—try again 💕'; digits = ''; updateDots(); return; }
    $('#lock').classList.add('hidden'); $('#shell').classList.remove('locked'); $('#nav').classList.remove('hidden'); show('welcome'); startCountdown();
  }
  window.addEventListener('keydown', e => { if (/^\d$/.test(e.key)) addDigit(e.key); if (e.key === 'Backspace') eraseDigit(); if (e.key === 'Enter') submitCode(); if (e.key === 'Escape') closeModal(); });

  const views = $$('.view');
  function show(id) {
    views.forEach(view => view.classList.toggle('active', view.id === id));
    $$('#nav button').forEach(button => button.classList.toggle('selected', button.dataset.view === id));
    const index = Math.max(0, views.findIndex(view => view.id === id));
    $('#progress').style.width = `${Math.min(100, index / Math.max(1, views.length - 1) * 100)}%`;
    $('#main').scrollTo({ top: 0, behavior: 'smooth' });
    window.scrollTo({ top: 0, behavior: 'smooth' });
    if (id === 'finale') { launchFireworks(); startAmbientHearts(); }
    else stopAmbientHearts();
  }
  $('#nav').addEventListener('click', e => { const button = e.target.closest('[data-view]'); if (button) show(button.dataset.view); });
  $$('[data-go]').forEach(button => button.addEventListener('click', () => show(button.dataset.go)));
  document.addEventListener('click', e => { const heart = document.createElement('span'); heart.className = 'cursor-heart'; heart.textContent = ['💖','✨','🌸'][Math.floor(Math.random()*3)]; heart.style.left = `${e.clientX}px`; heart.style.top = `${e.clientY}px`; document.body.appendChild(heart); setTimeout(() => heart.remove(), 1000); });

  function playBirthdayIntro() {
    const intro = $('#birthday-intro');
    const digital = $('.intro-digital');
    let timer;
    function finish() {
      clearInterval(timer);
      intro.classList.add('curtains-open');
      setTimeout(() => { intro.hidden = true; }, 900);
    }
    $('#skip-intro').addEventListener('click', finish, {once:true});
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      intro.hidden = true;
      return;
    }
    const start = Date.now();
    timer = setInterval(() => {
      const elapsed = Math.floor((Date.now() - start) / 1000);
      const seconds = Math.min(60, 55 + elapsed);
      digital.textContent = seconds === 60 ? '12:00:00' : '11:59:' + seconds;
      const angle = -30 + Math.min(5, (Date.now() - start) / 1000) * 6;
      $('.clock-second').style.transform = 'translateX(-50%) rotate(' + angle + 'deg)';
      if (elapsed >= 5) { clearInterval(timer); setTimeout(finish, 450); }
    }, 40);
  }
  // Midnight on December 25 in the device’s local time zone.
  const unlockTime = new Date(2026, 11, 25, 0, 0, 0).getTime();
  let gateTimer;
  function checkBirthdayDate() {
    const remaining = unlockTime - Date.now();
    if (remaining <= 0) {
      clearInterval(gateTimer);
      document.documentElement.classList.remove('date-locked');
      playBirthdayIntro();
      return true;
    }
    const seconds = Math.ceil(remaining / 1000);
    const days = Math.floor(seconds / 86400);
    const hours = Math.floor(seconds / 3600) % 24;
    const minutes = Math.floor(seconds / 60) % 60;
    const secs = seconds % 60;
    const pad = n => String(n).padStart(2, '0');
    $('#gate-countdown').textContent = days + 'd ' + pad(hours) + 'h ' + pad(minutes) + 'm ' + pad(secs) + 's';
    return false;
  }
  if (!checkBirthdayDate()) {
    gateTimer = setInterval(checkBirthdayDate, 1000);
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden && document.documentElement.classList.contains('date-locked')) checkBirthdayDate();
    });
  }

  // Midnight greeting and animated birthday-card detail.
  function startCountdown() {
    const end = Date.now() + 5000;
    countdownTimer = setInterval(() => { const left = Math.max(0, end - Date.now()); $('#countdown').textContent = `00:00:${String(Math.ceil(left / 1000)).padStart(2, '0')}`; if (!left) { clearInterval(countdownTimer); $('#countdown').textContent = '12:00 AM'; celebrate(28); } }, 200);
  }
  setTimeout(() => { const banner = $('#birthday-banner'); if (banner) banner.classList.add('revealed'); }, 500);
  $('#open-card').addEventListener('click', () => { $('#classic-letter').classList.toggle('revealed'); $('#open-card').textContent = $('#classic-letter').classList.contains('revealed') ? 'Close birthday letter ✕' : 'Open your birthday letter 💌'; if ($('#classic-letter').classList.contains('revealed')) typeLetter($('#classic-copy'), originalMessage, 24); });
  function typeLetter(target, text, delay = 34) { clearInterval(letterTimer); target.textContent = ''; let i = 0; letterTimer = setInterval(() => { target.textContent += text[i++]; if (i >= text.length) clearInterval(letterTimer); }, delay); }

  // Cupid bow and gift box: press / drag bow, or tap it.
  $('#bow').addEventListener('click', shootArrow);
  $('#gift-box').addEventListener('click', openBirthdayGift);
  $('#arrow-continue').addEventListener('click', () => show('cake'));
  let arrowTimer;
  function openBirthdayGift() {
    $('#gift-box').classList.add('open');
    $('#arrow-note').textContent = 'Your heart-shaped birthday surprise is open! 💖';
    $('#arrow-continue').classList.remove('hidden');
    burstAt($('#gift-box'), 18);
  }
  function shootArrow() {
    $('#arrow').classList.remove('fly');
    void $('#arrow').offsetWidth;
    $('#arrow').classList.add('fly');
    clearTimeout(arrowTimer);
    arrowTimer = setTimeout(() => {
      $('#heart-target').classList.remove('hit');
      void $('#heart-target').offsetWidth;
      $('#heart-target').classList.add('hit');
      openBirthdayGift();
      $('#arrow-note').textContent = 'Bullseye! Cupid opened your birthday gift. 💘';
    }, 600);
  }

  // interactive cake, with individual candles and relight control
  const candleRow = $('#candle-row');
  for (let i = 1; i <= 7; i++) { const candle = document.createElement('button'); candle.className = 'candle lit'; candle.setAttribute('aria-label', `Candle ${i}: lighted`); candle.innerHTML = '<span>🔥</span><i></i>'; candle.addEventListener('click', () => { if (!candle.classList.contains('lit')) return; candle.classList.remove('lit'); candle.setAttribute('aria-label', `Candle ${i}: blown out`); candleCount++; celebrate(2); if (candleCount === 7) { $('#cake-message').textContent = 'All seven candles out—may your wish come true! ✨'; $('#cake-message').classList.add('show'); celebrate(32); } }); candleRow.appendChild(candle); }
  $('#blow-all').addEventListener('click', () => $$('.candle.lit').forEach(candle => candle.click()));
  $('#relight').addEventListener('click', () => { candleCount = 0; $$('.candle').forEach(candle => { candle.classList.add('lit'); candle.setAttribute('aria-label', 'Lighted candle'); }); $('#cake-message').classList.remove('show'); $('#cake-message').textContent = 'Make a wish, then blow out the candles.'; });

  // Cupid's five reasons cards and five additional birthday wishes.
  const reasons = ['You stand beside me when life gets hard. 🤝','You always find a way to help me keep going. 💖','Your strength inspires me more than you know. 🌟','You care for the people you love with your whole heart. 🌸','I can always count on you—you are my sister and my friend. 🌹'];
  const reasonList = $('#reason-list');
  reasons.forEach((reason, i) => {
    const card = document.createElement('button');
    card.className = 'reason-card';
    card.innerHTML = `<span class="reason-balloon">🎈</span><span class="reason-text">${reason}</span><span class="reason-index">0${i + 1}</span>`;
    card.addEventListener('click', () => {
      if (card.classList.contains('revealed')) return;
      card.classList.add('revealed');
      popped.add(i);
      $('#reasons-count').textContent = `${popped.size} of 5 reasons revealed`;
    });
    reasonList.appendChild(card);
  });
  $('#all-reasons').addEventListener('click', () => {
    popped = new Set(reasons.map((_, index) => index));
    $$('.reason-card').forEach(card => card.classList.add('revealed'));
    $('#reasons-count').textContent = '5 of 5 reasons revealed';
  });

  // Keepsake boxes, memory gallery, animated letter, typed birthday greeting.
  const sisterLetter = 'Happy birthday to my wonderful sister. Thank you for standing beside me through every hard time, believing in me, and helping me keep going. You are stronger than you know, and I hope you feel how deeply loved and appreciated you are. I will always stand beside you, too. I love you. 💖';
  function openKeepsakeLetter() {
    $('#typed-keepsake').classList.add('open');
    typeLetter($('#typed-keepsake-copy'), sisterLetter, 22);
  }
  const giftDetails = [
    {title:'A gallery of our keepsakes 📸', icon:'📸', text:'Little moments to look back on and smile about.', action:'Open the full photo gallery', view:'memories', body: () => `<div class="gift-preview photos">${memories.map(([src,caption]) => `<button class="gift-preview-photo" data-photo="site-assets/family/${src}" data-caption="${caption}"><img src="site-assets/family/${src}" alt="${caption}" loading="lazy" decoding="async"></button>`).join('')}</div>`},
    {title:'Make a birthday wish 🎂', icon:'🎂', text:'Your cake is ready. Make a wish and blow out all seven candles.', action:'Go to the birthday cake', view:'cake', body: () => '<div class="gift-preview-cake"><span>🕯️🕯️🕯️🕯️🕯️🕯️🕯️</span><strong>🎂</strong><small>A wish for every bright year ahead</small></div>'},
    {title:'A letter from me 💌', icon:'💌', text:'For all the hard days you helped me through—and all the love I hope comes back to you.', action:'Read the full letter', view:'memories', body: () => `<div class="gift-preview-letter"><span class="script">To my strongest sister,</span><p>${sisterLetter}</p></div>`}
  ];
  $$('.mystery-gift').forEach((box, i) => box.addEventListener('click', () => {
    opened.add(i);
    box.classList.add('opened');
    $('#unlocked-note').textContent = `${opened.size} of 3 gifts opened${opened.size === 3 ? ' — every surprise is ready! ✨' : ''}`;
    $('#gift-modal-icon').textContent = giftDetails[i].icon;
    $('#gift-modal-title').textContent = giftDetails[i].title;
    $('#gift-modal-copy').textContent = giftDetails[i].text;
    $('#gift-modal-body').innerHTML = giftDetails[i].body();
    $('#gift-modal-action').textContent = giftDetails[i].action + ' →';
    $('#gift-modal-action').dataset.view = giftDetails[i].view;
    $('#gift-modal-action').dataset.giftIndex = String(i);
    $('#gift-modal').classList.add('open');
    $('#gift-modal').setAttribute('aria-hidden','false');
  }));
  $('#gift-modal-action').addEventListener('click', () => {
    const destination = $('#gift-modal-action').dataset.view;
    const giftIndex = Number($('#gift-modal-action').dataset.giftIndex);
    closeModal();
    show(destination);
    if (giftIndex === 2) openKeepsakeLetter();
  });
  $('#gift-modal-body').addEventListener('click', e => { const photo = e.target.closest('[data-photo]'); if (!photo) return; $('#viewer-image').src = photo.dataset.photo; $('#viewer-caption').textContent = photo.dataset.caption; $('#photo-viewer').classList.add('open'); $('#photo-viewer').setAttribute('aria-hidden','false'); });
  $('#modal-close').addEventListener('click', closeModal); $('#gift-modal').addEventListener('click', e => { if (e.target === $('#gift-modal')) closeModal(); });
  function closeModal() { $('#gift-modal').classList.remove('open'); $('#gift-modal').setAttribute('aria-hidden','true'); $('#photo-viewer').classList.remove('open'); $('#photo-viewer').setAttribute('aria-hidden','true'); }
  const galleryTrack = $('#gallery-track');
  const memories = [
    ['img_5588.webp','From the very beginning'],['school-days-v2.webp','A little school-day memory'],['img_2651.webp','Little days, big memories'],['img_0077.webp','A childhood keepsake'],['img_5586.webp','A memory from childhood'],['img_0081.webp','A moment together'],['img_0082.webp','A family moment'],['img_0074.webp','A day with family'],['img_0073.webp','A childhood gathering'],['img_0078.webp','A beautiful celebration'],['img_0079.webp','A day out'],['img_3392.webp','With your husband, always by your side'],['78b8fbd3-7bae-42c0-939a-c83f019cf263.webp','A portrait of my sister']
  ];
  function showPhoto(src, caption) {
    $('#viewer-image').src = `site-assets/family/${src}`;
    $('#viewer-image').alt = caption;
    $('#viewer-caption').textContent = caption;
    $('#photo-viewer').classList.add('open'); $('#photo-viewer').setAttribute('aria-hidden','false');
  }
  $('#featured-memory').addEventListener('click', () => showPhoto(...memories[0]));
  memories.forEach(([src,caption],i) => {
    const figure = document.createElement('button');
    figure.className = 'memory' + (i === 0 ? ' first-memory' : '');
    figure.innerHTML = `<img src="site-assets/family/${src}" alt="${caption}" loading="lazy" decoding="async"><span>${caption}</span>`;
    figure.addEventListener('click', () => showPhoto(src, caption));
    galleryTrack.appendChild(figure);
  });
  $('#gallery-prev').addEventListener('click',()=>scrollGallery(-1)); $('#gallery-next').addEventListener('click',()=>scrollGallery(1)); function scrollGallery(dir){ galleryIndex=(galleryIndex+dir+memories.length)%memories.length; galleryTrack.children[galleryIndex].scrollIntoView({behavior:'smooth',block:'nearest',inline:'center'}); }
  $('#photo-close').addEventListener('click',()=>{ $('#photo-viewer').classList.remove('open'); $('#photo-viewer').setAttribute('aria-hidden','true'); });
  $('#reveal-letter').addEventListener('click', () => {
    if ($('#typed-keepsake').classList.contains('open')) $('#typed-keepsake').classList.remove('open');
    else openKeepsakeLetter();
  });

  // Canvas firework finale and replayable confetti.
  const canvas = $('#fireworks'); const ctx = canvas.getContext('2d'); let particles=[]; let raf=0; let ambientTimer;
  function sizeCanvas(){const dpr=Math.min(devicePixelRatio||1,2);canvas.width=innerWidth*dpr;canvas.height=innerHeight*dpr;canvas.style.width=innerWidth+'px';canvas.style.height=innerHeight+'px';ctx.setTransform(dpr,0,0,dpr,0,0);} sizeCanvas();addEventListener('resize',sizeCanvas);
  function launchFireworks(){for(let j=0;j<5;j++)setTimeout(()=>firework(Math.random()*innerWidth,innerHeight*(.15+Math.random()*.45)),j*460);}
  function firework(x,y){for(let i=0;i<60;i++){const a=Math.PI*2*i/60,v=1.3+Math.random()*5;particles.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:55+Math.random()*30,color:['#ff7da4','#ffc768','#a584ed','#6ed0c2'][i%4]});}if(!raf)raf=requestAnimationFrame(drawFireworks);}
  function drawFireworks(){ctx.clearRect(0,0,innerWidth,innerHeight);particles=particles.filter(p=>p.life>0);particles.forEach(p=>{p.x+=p.vx;p.y+=p.vy;p.vy+=.035;p.vx*=.99;p.life--;ctx.globalAlpha=Math.min(p.life/18,1);ctx.fillStyle=p.color;ctx.beginPath();ctx.arc(p.x,p.y,2.5,0,Math.PI*2);ctx.fill();});ctx.globalAlpha=1;if(particles.length)raf=requestAnimationFrame(drawFireworks);else{raf=0;ctx.clearRect(0,0,innerWidth,innerHeight);}}
  $('#firework-again').addEventListener('click',launchFireworks);
  function startAmbientHearts(){stopAmbientHearts();ambientTimer=setInterval(()=>firework(Math.random()*innerWidth,innerHeight*.55),2200);}function stopAmbientHearts(){clearInterval(ambientTimer);}
  function burstAt(el,n){const rect=el.getBoundingClientRect();for(let i=0;i<n;i++){const h=document.createElement('span');h.className='burst-heart';h.textContent=['💖','✨','🎉','🌸'][i%4];h.style.left=`${rect.left+rect.width/2+(Math.random()-.5)*rect.width}px`;h.style.top=`${rect.top+rect.height/2+(Math.random()-.5)*rect.height}px`;document.body.appendChild(h);setTimeout(()=>h.remove(),1400);}}
  function celebrate(n=18){for(let i=0;i<n;i++){const x=innerWidth*(.12+Math.random()*.76),y=innerHeight*(.12+Math.random()*.55);setTimeout(()=>firework(x,y),i*45);}}
  function launchConfetti(count = 70) {
    const colors = ['#ff7da4', '#ffc768', '#a584ed', '#6ed0c2', '#ff9c6b'];
    for (let i = 0; i < count; i++) {
      const piece = document.createElement('span');
      piece.className = 'confetti-piece';
      piece.style.left = `${Math.random() * 100}vw`;
      piece.style.backgroundColor = colors[i % colors.length];
      piece.style.setProperty('--fall-time', `${2.2 + Math.random() * 2.3}s`);
      piece.style.setProperty('--sway', `${-90 + Math.random() * 180}px`);
      piece.style.animationDelay = `${Math.random() * .75}s`;
      document.body.appendChild(piece);
      setTimeout(() => piece.remove(), 5200);
    }
  }
  $('#celebrate').addEventListener('click', () => launchConfetti(110));
  const shareButton = $('#share-link');
  const shareStatus = $('#share-status');
  shareButton.addEventListener('click', async () => {
    const url = new URL(window.location.href);
    url.hash = '';
    const link = url.href;
    let copied = false;
    try {
      await navigator.clipboard.writeText(link);
      copied = true;
    } catch {
      const field = document.createElement('textarea');
      field.value = link;
      field.style.position = 'fixed';
      field.style.opacity = '0';
      document.body.appendChild(field);
      field.select();
      try { copied = document.execCommand('copy'); } catch {}
      field.remove();
    }
    const local = ['localhost', '127.0.0.1', '[::1]'].includes(url.hostname);
    if (copied) {
      shareStatus.textContent = local ? 'Local link copied. Publish the site to share it with others.' : 'Link copied! Ready to share anywhere.';
    } else {
      shareStatus.textContent = 'Copy this link to share.';
      window.prompt('Copy the website link:', link);
    }
  });
  // The card button points to the surprise teaser in the page markup.
  $('#teaser-yes').addEventListener('click', () => show('archery'));
  $('#teaser-no').addEventListener('click', () => {
    $('.dance-mascot').src = 'site-assets/shinchan-excited.gif';
    $('#teaser-copy').textContent = 'Shinchan says: pretty please? I made this just for you 🥺💖';
    $('#teaser-no').textContent = 'Okay, show me 🙈';
  });
  updateDots();
})();

