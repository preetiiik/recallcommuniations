{
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const root = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const lerp = (a, b, t) => a + (b - a) * t;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const WA = '918364266074';

  requestAnimationFrame(() => root.classList.add('loaded'));
  $('#yr').textContent = new Date().getFullYear();

  /* split text into masked words */
  const splitWords = el => {
    let i = 0;
    const walk = node => [...node.childNodes].forEach(n => {
      if (n.nodeType === 3) {
        const frag = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach(part => {
          if (!part) return;
          if (/^\s+$/.test(part)) { frag.append(' '); return; }
          const w = document.createElement('span'); w.className = 'word';
          const s = document.createElement('span'); s.textContent = part; s.style.setProperty('--i', i++);
          w.append(s); frag.append(w);
        });
        n.replaceWith(frag);
      } else if (n.nodeType === 1) {
        const w = document.createElement('span'); w.className = 'word';
        const s = n.cloneNode(true); s.style.setProperty('--i', i++);
        w.append(s); n.replaceWith(w);
      }
    });
    walk(el);
  };
  $$('[data-split]').forEach(splitWords);

  /* live open / closed status in store time (IST) */
  const status = () => {
    const p = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', weekday: 'short', hour: '2-digit', minute: '2-digit', hour12: false }).formatToParts(new Date()).map(x => [x.type, x.value]));
    const d = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 }[p.weekday], m = (+p.hour % 24) * 60 + +p.minute;
    const o = 630, c = 1260, el = $('[data-status]');
    let txt, open = false;
    if (d !== 0 && m >= o && m < c) { open = true; txt = m >= c - 60 ? 'Open now · closing soon at 9:00 PM' : 'Open now · until 9:00 PM'; }
    else if (d !== 0 && m < o) txt = 'Closed · opens today at 10:30 AM';
    else if (d === 6 || d === 0) txt = 'Closed · opens Monday at 10:30 AM';
    else txt = 'Closed · opens tomorrow at 10:30 AM';
    el.classList.toggle('open', open); el.classList.toggle('closed', !open);
    $('[data-status-text]').textContent = txt;
    $$('#hours li').forEach(li => li.classList.toggle('today', +li.dataset.d === d));
  };
  status(); setInterval(status, 60000);

  /* scroll velocity shared by several effects */
  let vel = 0, lastSY = scrollY, dir = 1;
  const hero = $('#hero');

  /* nav, dock, active link */
  const nav = $('#nav'), dock = $('#dock');
  let lastY = scrollY;
  const onNav = () => {
    const y = scrollY;
    nav.classList.toggle('solid', y > 40);
    if (y > 500 && y > lastY + 4 && !root.classList.contains('menu-open')) nav.classList.add('hide');
    if (y < lastY - 4) nav.classList.remove('hide');
    lastY = y;
    dock.classList.toggle('show', y > hero.offsetHeight * .7);
  };
  addEventListener('scroll', onNav, { passive: true }); onNav();
  const links = $$('.nav-links a');
  const secObs = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) links.forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + e.target.id));
  }), { rootMargin: '-45% 0px -50% 0px' });
  $$('main section[id]').forEach(s => secObs.observe(s));

  /* mobile menu */
  const burger = $('#burger'), menu = $('#menu');
  const setMenu = open => {
    root.classList.toggle('menu-open', open);
    burger.setAttribute('aria-expanded', open); burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    menu.setAttribute('aria-hidden', !open);
    document.body.style.overflow = open ? 'hidden' : '';
    if (open) nav.classList.remove('hide');
  };
  burger.addEventListener('click', () => setMenu(!root.classList.contains('menu-open')));
  $$('#menu a').forEach(a => a.addEventListener('click', () => setMenu(false)));
  addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });

  /* reveals: masked headings, clip-wipes for big images, fade-up for the rest */
  $$('h2[data-reveal]').forEach(h => { h.removeAttribute('data-reveal'); h.classList.add('split'); splitWords(h); });
  $$('.about-fig, .map').forEach(el => { el.dataset.reveal = 'clip'; });
  const revObs = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    const t = e.target;
    if (t.hasAttribute('data-reveal')) {
      const sibs = $$(':scope > [data-reveal]', t.parentElement).filter(x => !x.classList.contains('in'));
      t.style.setProperty('--d', Math.max(0, sibs.indexOf(t)) * 0.09 + 's');
    }
    t.classList.add('in'); revObs.unobserve(t);
  }), { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
  $$('[data-reveal], h2.split').forEach(el => revObs.observe(el));
  setTimeout(() => $$('[data-reveal], h2.split').forEach(el => { if (el.getBoundingClientRect().top < innerHeight) el.classList.add('in'); }), 2600);

  /* count-up numbers */
  const cntObs = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return; cntObs.unobserve(e.target);
    if (reduce) return;
    const el = e.target, end = +el.dataset.count, dec = +(el.dataset.dec || 0), t0 = performance.now(), dur = 1800;
    const tick = now => {
      const k = clamp((now - t0) / dur, 0, 1), v = end * (1 - Math.pow(1 - k, 4));
      el.textContent = v.toLocaleString('en-IN', { minimumFractionDigits: dec, maximumFractionDigits: dec });
      if (k < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }), { threshold: .6 });
  $$('[data-count]').forEach(el => cntObs.observe(el));

  /* pointer: cursor, magnetic buttons, card spotlight, tile tilt */
  let pmx = 0, pmy = 0;
  if (fine && !reduce) {
    const cur = $('.cursor'), dot = $('.cursor-dot'), ring = $('.cursor-ring');
    let mx = innerWidth / 2, my = innerHeight / 2, rx = mx, ry = my;
    addEventListener('pointermove', e => {
      mx = e.clientX; my = e.clientY; pmx = mx / innerWidth - .5; pmy = my / innerHeight - .5;
      dot.style.transform = `translate(${mx}px,${my}px) translate(-50%,-50%)`;
    });
    const loop = () => { rx = lerp(rx, mx, .18); ry = lerp(ry, my, .18); ring.style.transform = `translate(${rx}px,${ry}px) translate(-50%,-50%)`; requestAnimationFrame(loop); };
    loop();
    $$('a,button,summary,.card,input').forEach(el => {
      el.addEventListener('pointerenter', () => cur.classList.add('big'));
      el.addEventListener('pointerleave', () => cur.classList.remove('big'));
    });
    $$('.magnetic').forEach(b => {
      b.addEventListener('pointermove', e => {
        const r = b.getBoundingClientRect();
        b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * .25}px,${(e.clientY - r.top - r.height / 2) * .35}px)`;
      });
      b.addEventListener('pointerleave', () => { b.style.transform = ''; });
    });
    $$('.card').forEach(c => c.addEventListener('pointermove', e => {
      const r = c.getBoundingClientRect();
      c.style.setProperty('--mx', e.clientX - r.left + 'px'); c.style.setProperty('--my', e.clientY - r.top + 'px');
    }));
    $$('.tilt').forEach(t => {
      t.addEventListener('pointermove', e => {
        const r = t.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
        t.style.transform = `perspective(900px) rotateY(${x * 6}deg) rotateX(${-y * 6}deg)`;
      });
      t.addEventListener('pointerleave', () => { t.style.transform = ''; });
    });
  }

  /* hero: orbiting products, parallax type, scroll split */
  const stage = $('#stage'), phone = $('.hero-phone'), orbs = $$('#orbit .orb'), t1 = $('.ht-1'), t2 = $('.ht-2');
  let ang = 0, spin = 1, hx = 0, hy = 0;
  stage.addEventListener('pointerenter', () => { spin = .25; });
  stage.addEventListener('pointerleave', () => { spin = 1; phone.style.transform = ''; });
  if (fine && !reduce) stage.addEventListener('pointermove', e => {
    const r = stage.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
    phone.style.transform = `perspective(1000px) rotateY(${x * 22}deg) rotateX(${-y * 16}deg)`;
  });
  setTimeout(() => { root.classList.add('orbit-on'); if (!reduce) phone.classList.add('float'); }, 2500);
  let prev = performance.now();
  const heroLoop = now => {
    const dt = Math.min(50, now - prev); prev = now;
    const sy = scrollY, dv = sy - lastSY; lastSY = sy;
    if (dv) dir = dv > 0 ? 1 : -1;
    vel = lerp(vel, dv, .12);
    const H = hero.offsetHeight;
    if (sy < H + 100) {
      const W = stage.clientWidth, rx = W * (innerWidth < 600 ? .47 : .59), ry = W * .19;
      if (!reduce) ang += dt * .00022 * spin * (1 + Math.min(4, Math.abs(vel) * .08));
      orbs.forEach((o, i) => {
        const a = ang + i * Math.PI * 2 / orbs.length, s = Math.sin(a), k = (1 + s) / 2;
        o.style.transform = `translate3d(${Math.cos(a) * rx}px,${s * ry}px,0) scale(${.66 + .34 * k})`;
        o.style.zIndex = s > 0 ? 3 : 1;
        o.style.filter = `brightness(${.6 + .4 * k})`;
      });
      hx = lerp(hx, pmx, .06); hy = lerp(hy, pmy, .06);
      const k = reduce ? 0 : clamp(sy / H, 0, 1);
      t1.style.transform = `translate3d(${-k * 18 + hx * -2}vw,${hy * -12}px,0)`;
      t2.style.transform = `translate3d(${k * 18 + hx * 3}vw,${hy * 10}px,0)`;
      stage.style.transform = `translate3d(${hx * 14}px,${k * 60}px,0) scale(${1 + k * .12})`;
      stage.style.opacity = 1 - k * .6;
    }
    requestAnimationFrame(heroLoop);
  };
  requestAnimationFrame(heroLoop);

  /* marquee: speed and direction follow your scroll */
  const mq = $('.marquee-track');
  if (!reduce) {
    mq.style.animation = 'none';
    let mx = 0;
    const mLoop = () => {
      const half = mq.scrollWidth / 2;
      mx -= (.6 + Math.min(14, Math.abs(vel) * .35)) * dir;
      if (mx <= -half) mx += half;
      if (mx > 0) mx -= half;
      mq.style.transform = `translate3d(${mx}px,0,0)`;
      requestAnimationFrame(mLoop);
    };
    mLoop();
  }

  /* products: pinned horizontal scroll on wide screens, swipe rail elsewhere */
  const prod = $('#products'), track = $('#railTrack'), rail = $('#rail'), bar = $('#railBar'), cards = $$('.card', track);
  const wide = matchMedia('(min-width: 900px)');
  let dist = 0;
  if (!reduce) cards.forEach(c => c.classList.add('pre'));
  const cardObs = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return; cardObs.disconnect();
    cards.forEach((c, i) => setTimeout(() => c.classList.remove('pre'), i * 90));
  }), { threshold: .15 });
  cardObs.observe(prod);
  const onRail = () => {
    let k;
    if (prod.classList.contains('pinned')) {
      k = clamp(-prod.getBoundingClientRect().top / (prod.offsetHeight - innerHeight || 1), 0, 1);
      track.style.transform = `translate3d(${-dist * k}px,0,0) skewX(${clamp(-vel * .12, -6, 6)}deg)`;
    } else k = rail.scrollLeft / Math.max(1, rail.scrollWidth - rail.clientWidth);
    bar.style.transform = `scaleX(${.08 + .92 * k})`;
    const cx = innerWidth / 2;
    cards.forEach(c => {
      const im = c.querySelector('img'); if (!im) return;
      const r = c.getBoundingClientRect(); if (r.right < -200 || r.left > innerWidth + 200) return;
      im.style.translate = `${clamp((r.left + r.width / 2 - cx) * -.06, -40, 40)}px 0`;
    });
  };
  const layoutRail = () => {
    const pin = wide.matches && !reduce;
    prod.classList.toggle('pinned', pin);
    track.style.transform = '';
    if (pin) { dist = Math.max(0, track.scrollWidth - innerWidth); prod.style.setProperty('--pin-h', innerHeight + dist + 'px'); }
    else prod.style.removeProperty('--pin-h');
    onRail();
  };
  const railLoop = () => { if (!reduce) { const r = prod.getBoundingClientRect(); if (r.bottom > 0 && r.top < innerHeight) onRail(); } requestAnimationFrame(railLoop); };
  railLoop();
  rail.addEventListener('scroll', onRail, { passive: true });
  addEventListener('resize', layoutRail);
  if (wide.addEventListener) wide.addEventListener('change', layoutRail);
  addEventListener('load', layoutRail); layoutRail();
  $$('.hero-foot [data-slide]').forEach(a => a.addEventListener('click', e => {
    const card = cards[+a.dataset.slide]; if (!card) return;
    e.preventDefault();
    if (prod.classList.contains('pinned')) {
      const k = clamp(card.offsetLeft / (track.scrollWidth - innerWidth * .2), 0, 1);
      scrollTo({ top: prod.offsetTop + k * dist, behavior: reduce ? 'auto' : 'smooth' });
    } else { prod.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' }); rail.scrollTo({ left: card.offsetLeft - 18, behavior: 'smooth' }); }
  }));

  /* repair bench: crossfade image as rows activate */
  const items = $$('#svc li'), imgs = [$('#benchA'), $('#benchB')], bName = $('#benchName'), bCount = $('#benchCount');
  let cur = 0, front = 0;
  const activate = i => {
    if (i === cur) return; cur = i;
    items.forEach((li, j) => li.classList.toggle('on', j === i));
    const back = imgs[1 - front], nm = items[i].querySelector('.svc-name').textContent;
    back.src = items[i].dataset.img; back.alt = nm;
    imgs[front].classList.remove('is-on'); imgs[front].alt = ''; back.classList.add('is-on'); front = 1 - front;
    bName.textContent = nm; bCount.textContent = `${i + 1} / ${items.length}`;
  };
  items.forEach((li, i) => {
    li.querySelector('button').addEventListener('click', () => activate(i));
    if (fine) li.addEventListener('pointerenter', () => activate(i));
  });
  const svcObs = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) activate(items.indexOf(e.target)); }), { rootMargin: '-48% 0px -48% 0px' });
  items.forEach(li => svcObs.observe(li));

  /* sell & buy */
  const sw = $('.switch'), tabS = $('#tabSell'), tabB = $('#tabBuy'), pS = $('#panelSell'), pB = $('#panelBuy'), tv = $('#tradeVisual');
  const tvText = {
    sell: { t1: 'Cracked screen?', s1: 'Bring it in anyway.', t2: 'Upgrade and save', s2: 'Put its value towards a new phone', p1: 'Tell us about it', p2: 'Bring it in for a check', p3: 'Get paid or exchange' },
    buy: { t1: 'Checked in front of you', s1: 'Battery, IMEI, cameras', t2: 'Flagships for less', s2: 'Quality pre-owned phones', p1: 'Share your budget', p2: 'See what is in stock', p3: 'Test it at the counter' }
  };
  const setMode = m => {
    const buy = m === 'buy';
    sw.classList.toggle('buy', buy);
    tabS.setAttribute('aria-selected', !buy); tabB.setAttribute('aria-selected', buy);
    pS.hidden = buy; pB.hidden = !buy;
    pS.classList.toggle('is-on', !buy); pB.classList.toggle('is-on', buy);
    tv.dataset.mode = m;
    $('.tv-sell', tv).classList.toggle('is-on', !buy); $('.tv-buy', tv).classList.toggle('is-on', buy);
    $$('[data-tv]', tv).forEach(el => { el.textContent = tvText[m][el.dataset.tv]; });
    $$('.tv-badge', tv).forEach(b => { b.classList.remove('swap'); void b.offsetWidth; b.classList.add('swap'); });
  };
  tabS.addEventListener('click', () => setMode('sell'));
  tabB.addEventListener('click', () => setMode('buy'));
  $$('[role=tab]').forEach(t => t.addEventListener('keydown', e => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    const o = t === tabS ? tabB : tabS; o.click(); o.focus();
  }));

  const picks = name => $$(`.chips[data-name="${name}"] button.on`).map(b => (b.querySelector('b') || b).textContent);
  const wa = msg => `https://wa.me/${WA}?text=${encodeURIComponent(msg)}`;
  const model = $('#sellModel'), budget = $('#budget'), bOut = $('#budgetOut');
  const inr = v => '₹' + (+v).toLocaleString('en-IN');
  const updSell = () => {
    const brand = picks('brand')[0], cond = picks('cond')[0], age = picks('age')[0], ex = picks('extras'), md = model.value.trim();
    $('#sellBar').style.width = [brand, md, cond, age].filter(Boolean).length * 25 + '%';
    const phoneName = [brand, md].filter(Boolean).join(' ');
    const parts = [phoneName || null, cond && `${cond.toLowerCase()} condition`, age && `${age.toLowerCase()} old`, ex.length && `with ${ex.join(', ').toLowerCase()}`].filter(Boolean);
    $('#sellSum').textContent = parts.length ? parts.join(' · ') : 'Pick a brand to get started.';
    $('#sellWa').href = wa(`Hi Recall Communications, I'd like a quote to sell my phone.\nPhone: ${phoneName || '-'}\nCondition: ${cond || '-'}\nAge: ${age || '-'}\nComes with: ${ex.join(', ') || 'nothing extra'}`);
  };
  const updBuy = () => {
    const v = +budget.value, br = picks('bbrand'), need = picks('need');
    bOut.textContent = inr(v);
    budget.style.setProperty('--p', (v - budget.min) / (budget.max - budget.min) * 100 + '%');
    const brands = !br.length || br.includes('Any') ? 'Any brand' : br.join(' or ');
    $('#buySum').textContent = `${brands} under ${inr(v)}${need.length ? ' · ' + need.join(', ').toLowerCase() : ''}.`;
    $('#buyWa').href = wa(`Hi Recall Communications, I'm looking for a pre-owned phone.\nBudget: up to ${inr(v)}\nBrand: ${brands}\nMust have: ${need.join(', ') || 'no preference'}\nWhat do you have in stock?`);
  };
  $$('.chips').forEach(g => g.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    const btns = $$('button', g);
    if (g.hasAttribute('data-single')) btns.forEach(x => x.classList.toggle('on', x === b && !b.classList.contains('on')));
    else if (g.dataset.name === 'bbrand') {
      const any = btns[0];
      if (b === any) btns.forEach(x => x.classList.toggle('on', x === any));
      else { b.classList.toggle('on'); any.classList.toggle('on', !btns.slice(1).some(x => x.classList.contains('on'))); }
    } else b.classList.toggle('on');
    btns.forEach(x => x.setAttribute('aria-pressed', x.classList.contains('on')));
    updSell(); updBuy();
  }));
  model.addEventListener('input', updSell);
  budget.addEventListener('input', updBuy);
  updSell(); updBuy();
  $$('form.tp').forEach(f => f.addEventListener('submit', e => e.preventDefault()));

  /* about image parallax + footer word fill */
  const aImg = $('.about-fig img'), word = $('[data-word]');
  const onPar = () => {
    if (reduce) return;
    const r = aImg.parentElement.getBoundingClientRect();
    if (r.bottom > 0 && r.top < innerHeight) aImg.style.transform = `translate3d(0,${((r.top + r.height / 2) / innerHeight - .5) * -60 - 30}px,0)`;
    const w = word.getBoundingClientRect();
    if (w.top < innerHeight) word.style.setProperty('--fill', clamp((innerHeight - w.top) / (w.height + 60), 0, 1) * 100 + '%');
  };
  addEventListener('scroll', onPar, { passive: true }); onPar();

  /* reviews carousel with word-by-word entrance */
  const quotes = $$('.quote'), dots = $('#qDots');
  quotes.forEach(qt => splitWords(qt.querySelector('blockquote')));
  let q = 0, qTimer;
  dots.innerHTML = quotes.map((_, i) => `<i class="${i ? '' : 'on'}"></i>`).join('');
  const showQ = i => {
    q = (i + quotes.length) % quotes.length;
    quotes.forEach((el, j) => el.classList.toggle('is-on', j === q));
    $$('i', dots).forEach((d, j) => d.classList.toggle('on', j === q));
  };
  const auto = () => { clearInterval(qTimer); if (!reduce) qTimer = setInterval(() => showQ(q + 1), 7000); };
  $('#qPrev').addEventListener('click', () => { showQ(q - 1); auto(); });
  $('#qNext').addEventListener('click', () => { showQ(q + 1); auto(); });
  auto();

  /* FAQ: one open at a time */
  const dets = $$('#acc details');
  dets.forEach(d => d.addEventListener('toggle', () => { if (d.open) dets.forEach(o => { if (o !== d) o.open = false; }); }));
}
