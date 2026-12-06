/* =========================================================
   OXE | AGÊNCIA SOCIAL MEDIA — interações + GSAP/ScrollTrigger
   ========================================================= */
(() => {
  'use strict';

  /* ================= CONFIGURAÇÃO =================
     Coloque aqui o WhatsApp da agência: 55 + DDD + número, só dígitos.
     Ex.: '5575999998888'. Enquanto estiver vazio, os botões levam ao Instagram. */
  const WHATSAPP = '5573981010551';
  const INSTAGRAM = 'https://www.instagram.com/oxeeagencia/';

  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Links de WhatsApp ---------- */
  $$('[data-wa]').forEach((a) => {
    a.href = WHATSAPP
      ? `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(a.dataset.wa)}`
      : INSTAGRAM;
    a.target = '_blank';
    a.rel = 'noopener';
  });

  $$('[data-ano]').forEach((el) => { el.textContent = new Date().getFullYear(); });
  $$('[data-hoje]').forEach((el) => {
    try { const d = new Date().toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' }); el.textContent = d.charAt(0).toUpperCase() + d.slice(1); } catch (e) { /* mantém o texto do HTML */ }
  });

  /* ---------- Header: fundo ao rolar + botão flutuante ---------- */
  const topo = $('#topo');
  const wa = $('.wa-flutuante');
  const onScroll = () => {
    const y = window.scrollY;
    topo.classList.toggle('is-scrolled', y > 12);
    wa.classList.toggle('is-visible', y > window.innerHeight * 2.2);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- Menu mobile ---------- */
  const menuBtn = $('.topo__menu');
  const menu = $('#menu-mobile');
  const setMenu = (open) => {
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
    menu.hidden = !open;
    document.body.style.overflow = open ? 'hidden' : '';
  };
  menuBtn.addEventListener('click', () => setMenu(menu.hidden));
  $$('a', menu).forEach((a) => a.addEventListener('click', () => setMenu(false)));
  window.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !menu.hidden) setMenu(false); });

  /* ---------- Menu ativo conforme a seção ---------- */
  const navMap = { intro: 'intro', servicos: 'servicos', metodo: 'servicos', bastidores: 'bastidores', conversa: 'contato', contato: 'contato' };
  const navLinks = $$('.topo__nav a');
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (!en.isIntersecting) return;
      const alvo = navMap[en.target.id];
      navLinks.forEach((a) => a.classList.toggle('is-active', a.dataset.nav === alvo));
    });
  }, { rootMargin: '-50% 0px -50% 0px' });
  Object.keys(navMap).forEach((id) => { const s = document.getElementById(id); if (s) io.observe(s); });

  /* ---------- Faixa de cidades (loop infinito) ---------- */
  const trilho = $('.faixa__trilho');
  if (trilho) {
    const grupo = document.createElement('div');
    grupo.className = 'faixa__grupo';
    while (trilho.firstChild) grupo.appendChild(trilho.firstChild);
    const copia = grupo.cloneNode(true);
    copia.setAttribute('aria-hidden', 'true');
    trilho.append(grupo, copia);
  }

  /* =========================================================
     BENTO — interações
     ========================================================= */
  // 1. Planner da semana
  const semana = [
    ['CARROSSEL', 'Educativo: 3 erros que travam suas vendas', 'autoridade'],
    ['REELS', 'Bastidor: um dia de produção no seu negócio', 'conexão'],
    ['STORIES', 'Enquete: qual produto chega na próxima semana?', 'engajamento'],
    ['REELS', 'Trend adaptada com o sotaque da sua marca', 'alcance'],
    ['POST', 'Oferta da semana com prova real de cliente', 'venda'],
    ['STORIES', 'Bastidores do sábado + caixinha de perguntas', 'relacionamento'],
    ['RESPIRO', 'Domingo é dia de olhar os números (e ir à praia)', 'análise'],
  ];
  const out = $('.planner__out');
  $$('.planner__day').forEach((btn) => {
    btn.setAttribute('aria-selected', btn.classList.contains('is-on'));
    btn.addEventListener('click', () => {
      $$('.planner__day').forEach((b) => { b.classList.remove('is-on'); b.setAttribute('aria-selected', 'false'); });
      btn.classList.add('is-on');
      btn.setAttribute('aria-selected', 'true');
      const [tipo, titulo, obj] = semana[+btn.dataset.dia];
      $('.planner__tipo', out).textContent = tipo;
      $('.planner__titulo', out).textContent = titulo;
      $('.planner__meta', out).textContent = `OBJETIVO → ${obj}`;
      if (window.gsap && !reduce) gsap.fromTo(out.children, { y: 12, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.45, stagger: 0.05, ease: 'power3.out' });
    });
  });

  // 2. Gravador de Reels
  const reel = $('.reel');
  if (reel) {
    const btn = $('.reel__btn', reel);
    const tempo = $('.reel__time', reel);
    const barra = $('.reel__bar i', reel);
    const video = $('.reel__video', reel);
    const fmt = (s) => `00:${String(Math.floor(s)).padStart(2, '0')}`;
    let raf = 0;
    const atualiza = () => {
      const d = video.duration || 1;
      tempo.textContent = fmt(video.currentTime);
      barra.style.width = `${(video.currentTime / d) * 100}%`;
      if (!video.paused) raf = requestAnimationFrame(atualiza);
    };
    // Toca sozinho (sem som) quando aparece; o botão liga e desliga o som.
    const rotulo = () => {
      const comSom = !video.paused && !video.muted;
      reel.classList.toggle('is-rec', !video.paused);
      reel.classList.toggle('is-som', comSom);
      btn.setAttribute('aria-pressed', String(comSom));
      btn.textContent = comSom ? '■ Silenciar' : '▶ Ouvir com som';
    };
    const tocar = () => { const p = video.play(); if (p) p.catch(() => rotulo()); };
    video.addEventListener('play', () => { rotulo(); cancelAnimationFrame(raf); atualiza(); });
    video.addEventListener('pause', () => { rotulo(); cancelAnimationFrame(raf); });
    video.addEventListener('volumechange', rotulo);
    btn.addEventListener('click', () => {
      if (video.paused || video.muted) {
        $$('.media video').forEach((o) => { o.muted = true; });
        video.muted = false;
        const p = video.play();
        if (p) p.catch(() => { video.muted = true; tocar(); });
      } else {
        video.muted = true;
      }
    });
    // tocar na tela também dá play (modo economia de bateria do iPhone bloqueia o automático)
    $('.reel__screen', reel).addEventListener('click', () => { if (video.paused) tocar(); });
    new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !reduce) { if (video.paused) tocar(); }
      else if (!video.paused) { video.pause(); video.muted = true; }
    }, { threshold: 0.3 }).observe(video);
    rotulo();
  }

  // 3. Cidades do tráfego pago
  const cidadesOut = $('.cidades__out');
  const contaCidades = () => {
    const n = $$('.cidade.is-on').length;
    cidadesOut.textContent = n === 0
      ? '[ escolha pelo menos uma cidade ]'
      : `[ ${n} ${n === 1 ? 'cidade' : 'cidades'} no alvo ]`;
  };
  $$('.cidade').forEach((c) => {
    c.setAttribute('aria-pressed', c.classList.contains('is-on'));
    c.addEventListener('click', () => {
      const on = c.classList.toggle('is-on');
      c.setAttribute('aria-pressed', String(on));
      contaCidades();
    });
  });

  // 4. Card que vira
  const flipCard = $('.card--flip');
  if (flipCard) {
    const flipBtn = $('.flip', flipCard);
    flipBtn.setAttribute('aria-pressed', 'false');
    flipBtn.addEventListener('click', () => {
      const on = flipCard.classList.toggle('is-flipped');
      flipBtn.setAttribute('aria-pressed', String(on));
    });
  }

  /* =========================================================
     PORTFÓLIO — carrega assets/portfolio/* se existirem
     ========================================================= */
  const ICON_PLAY = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M8 5v14l11-7z"/></svg>';
  const ICON_PAUSE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>';
  const ICON_CAM = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/></svg>';

  // No celular (sobretudo iPhone) o vídeo só baixa quando toca: por isso ele
  // aparece logo com a capa (.jpg ao lado do .mp4) e o play é pedido quando entra na tela.
  const videoIO = new IntersectionObserver((entries) => {
    entries.forEach(({ target: v, isIntersecting }) => {
      if (v.dataset.userPaused) return;
      if (isIntersecting && !reduce) {
        const p = v.play();
        if (p) p.catch(() => {}); // modo economia: fica a capa + botão de play
      } else v.pause();
    });
  }, { threshold: 0.35 });

  $$('.media').forEach((fig) => {
    const src = fig.dataset.src;
    const isVideo = fig.dataset.tipo === 'video';
    const ph = document.createElement('div');
    ph.className = 'media__ph';
    ph.innerHTML = `<span class="media__icon">${isVideo ? ICON_PLAY : ICON_CAM}</span><span class="media__file mono">${src.split('/').pop()}</span>`;
    fig.prepend(ph);

    if (isVideo) {
      const v = document.createElement('video');
      v.muted = true; v.defaultMuted = true; v.loop = true; v.playsInline = true; v.preload = 'metadata';
      v.setAttribute('muted', '');
      v.setAttribute('playsinline', '');
      v.setAttribute('webkit-playsinline', '');
      v.setAttribute('aria-label', fig.querySelector('.media__tag')?.textContent || 'Vídeo');
      v.poster = fig.dataset.poster || src.replace(/\.mp4$/i, '.jpg');
      const pronto = () => fig.classList.add('is-loaded');
      ['loadedmetadata', 'loadeddata', 'playing'].forEach((ev) => v.addEventListener(ev, pronto, { once: true }));
      const capa = new Image();
      capa.onload = pronto;
      capa.src = v.poster;
      v.addEventListener('error', () => { fig.classList.remove('is-loaded'); v.remove(); }, { once: true });
      v.src = src;
      fig.prepend(v);
      videoIO.observe(v);

      const play = document.createElement('button');
      play.type = 'button';
      play.className = 'media__play';
      play.setAttribute('aria-label', 'Tocar com som');
      play.innerHTML = ICON_PLAY;
      const icone = () => {
        const tocandoComSom = !v.paused && !v.muted;
        play.innerHTML = tocandoComSom ? ICON_PAUSE : ICON_PLAY;
        play.setAttribute('aria-label', tocandoComSom ? 'Pausar' : 'Tocar com som');
      };
      ['play', 'pause', 'volumechange'].forEach((ev) => v.addEventListener(ev, icone));
      play.addEventListener('click', () => {
        if (v.paused || v.muted) {
          // pausa os outros que estiverem com som
          $$('.media video').forEach((o) => { if (o !== v && !o.muted) { o.muted = true; } });
          const r = $('.reel__video'); if (r) r.muted = true;
          v.muted = false; delete v.dataset.userPaused;
          const p = v.play();
          if (p) p.catch(() => { v.muted = true; v.play().catch(() => {}); });
        } else {
          v.pause(); v.dataset.userPaused = '1';
        }
      });
      fig.append(play);
    } else {
      const img = new Image();
      img.alt = fig.querySelector('.media__tag')?.textContent || '';
      img.loading = 'lazy';
      img.decoding = 'async';
      img.onload = () => fig.classList.add('is-loaded');
      img.onerror = () => img.remove();
      img.src = src;
      fig.prepend(img);
    }
  });

  /* =========================================================
     GSAP — abertura (chapéu) + scrollytelling (notebook → celular)
     ========================================================= */
  if (!window.gsap || !window.ScrollTrigger) {
    document.documentElement.classList.add('no-gsap');
    return;
  }
  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.config({ ignoreMobileResize: true });

  // quebra títulos em palavras para revelar uma a uma (mantém <em>)
  const splitWords = (el) => {
    if (!el) return [];
    const frag = document.createDocumentFragment();
    [...el.childNodes].forEach((node) => {
      const tag = node.nodeType === 1 ? node.tagName.toLowerCase() : null;
      node.textContent.split(/(\s+)/).forEach((part) => {
        if (!part) return;
        if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(' ')); return; }
        const w = document.createElement('span'); w.className = 'w';
        const i = document.createElement('span'); i.className = 'wi'; i.textContent = part;
        if (tag) { const t = document.createElement(tag); t.appendChild(i); w.appendChild(t); } else w.appendChild(i);
        frag.appendChild(w);
      });
    });
    el.textContent = '';
    el.appendChild(frag);
    return $$('.wi', el);
  };
  const heroWords = splitWords($('.hero__title'));
  const fechWords = splitWords($('.fechamento__frase'));

  /* ---- 1. Abertura: notebook entra e o chapéu cai sobre o "O" ---- */
  const chapeu = '.logo-anim__chapeu';
  const POUSO = -3; // inclinação final do chapéu (graus)
  if (reduce) {
    gsap.set(chapeu, { rotation: POUSO });
  } else {
    gsap.timeline({ defaults: { ease: 'power3.out' }, delay: 0.15 })
      .from('.laptop', { y: 70, autoAlpha: 0, duration: 1.1 })
      .from('.screen-bar', { autoAlpha: 0, duration: 0.5 }, '-=0.5')
      .from('.logo-anim__letras', { autoAlpha: 0, y: 14, duration: 0.6 }, '-=0.45')
      .from('.screen-tag', { autoAlpha: 0, y: 8, duration: 0.5 }, '<0.15')
      .fromTo(chapeu, { yPercent: -230 }, { yPercent: 0, duration: 1.45, ease: 'bounce.out' }, '-=0.2')
      .fromTo(chapeu, { rotation: -38 }, { rotation: POUSO, duration: 1.7, ease: 'elastic.out(1, 0.4)' }, '<')
      .from('.scroll-hint > *, .hero__meta', { autoAlpha: 0, y: 14, duration: 0.7, stagger: 0.08 }, '-=0.9');
  }

  /* ---- 2. Scroll: notebook sai, celular entra com o perfil da Oxe ---- */
  const mm = gsap.matchMedia();
  mm.add({ desk: '(min-width: 900px)', mob: '(max-width: 899.98px)' }, (ctx) => {
    const { desk } = ctx.conditions;
    const screen = $('.phone__screen');
    const ig = $('.ig');

    const tl = gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: {
        trigger: '.hero',
        start: 'top top',
        end: () => `+=${window.innerHeight * (desk ? 1.9 : 1.6)}`,
        scrub: reduce ? true : 0.9,
        pin: true,
        anticipatePin: 1,
        invalidateOnRefresh: true,
      },
    });

    tl.to('.scroll-hint', { autoAlpha: 0, y: 24, duration: 0.15 }, 0)
      .to('.hero__meta', { autoAlpha: 0, duration: 0.15 }, 0)
      .to('.layer--laptop', {
        xPercent: desk ? -58 : -42, scale: 0.55, rotationY: 28, transformPerspective: 1400,
        autoAlpha: 0, duration: 0.6, ease: 'power2.in',
      }, 0.02)
      .fromTo('.layer--phone',
        { xPercent: desk ? 62 : 75, scale: 0.78, rotation: 7, autoAlpha: 0 },
        { xPercent: 0, scale: 1, rotation: 0, autoAlpha: 1, duration: 0.6, ease: 'power3.out' }, 0.3)
      .fromTo('.phone', { scale: 1 }, { scale: desk ? 1.05 : 1.03, duration: 0.5, ease: 'sine.inOut' }, 0.85)
      .fromTo('.hero__copy', { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.01 }, 0.5)
      .fromTo('.hero__copy .kicker', { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: 0.2 }, 0.5)
      .fromTo(heroWords, { yPercent: 115 }, { yPercent: 0, duration: 0.3, stagger: 0.035, ease: 'power3.out' }, 0.55)
      .fromTo('.ig__grid .tile', { scale: 0.6, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: 0.22, stagger: 0.025, ease: 'back.out(2)' }, 0.72)
      .to(ig, { y: () => Math.min(0, screen.clientHeight - ig.scrollHeight), duration: 0.45, ease: 'power1.inOut' }, 1.0);

    if (desk) {
      tl.fromTo('.hero__side', { autoAlpha: 0, x: 40 }, { autoAlpha: 1, x: 0, duration: 0.3, ease: 'power3.out' }, 0.8);

      // parallax suave nas colunas do portfólio
      $$('.galeria__col').forEach((col, i) => {
        gsap.fromTo(col, { y: i % 2 ? 60 : 0 }, {
          y: i % 2 ? -40 : 30, ease: 'none',
          scrollTrigger: { trigger: '.galeria', start: 'top bottom', end: 'bottom top', scrub: true },
        });
      });
    }
  });

  /* ---- 3. Revelações editoriais ---- */
  gsap.set('[data-reveal]', { autoAlpha: 0, y: 44 });
  ScrollTrigger.batch('[data-reveal]', {
    start: 'top 88%',
    once: true,
    onEnter: (batch) => gsap.to(batch, {
      autoAlpha: 1, y: 0, duration: reduce ? 0.01 : 0.9, stagger: 0.09, ease: 'power3.out', clearProps: 'transform',
    }),
  });

  gsap.utils.toArray('.media').forEach((m) => {
    gsap.from(m, {
      clipPath: 'inset(18% 10% 18% 10% round 24px)', autoAlpha: 0, duration: reduce ? 0.01 : 1.1, ease: 'power3.out',
      scrollTrigger: { trigger: m, start: 'top 90%', once: true },
      clearProps: 'clipPath',
    });
  });

  gsap.fromTo('.metodo__linha i', { scaleX: 0 }, {
    scaleX: 1, ease: 'none',
    scrollTrigger: { trigger: '.metodo', start: 'top 75%', end: 'bottom 70%', scrub: true },
  });

  /* ---- 4. WhatsApp: notificações chegando no celular ---- */
  const notifs = $$('.notif');
  const conta = $('.wa-demo__conta');
  if (notifs.length && !reduce) {
    const PASSO = 1.25; // segundos entre uma mensagem e outra
    gsap.set(notifs, { autoAlpha: 0, y: -28, scale: 0.94 });
    conta.textContent = '0';
    const waTl = gsap.timeline({ paused: true, repeat: -1, repeatDelay: 1.2 });
    notifs.forEach((n, i) => {
      const t = 0.4 + i * PASSO;
      waTl.to(n, { autoAlpha: 1, y: 0, scale: 1, duration: 0.6, ease: 'back.out(1.7)' }, t)
        .fromTo('.phone--wa', { x: 0 }, { x: 4, duration: 0.05, repeat: 7, yoyo: true, ease: 'none' }, t)
        .call(() => { conta.textContent = String(i + 1); }, null, t);
    });
    waTl.to(notifs, { autoAlpha: 0, y: -16, duration: 0.45, stagger: 0.06, ease: 'power2.in' }, `+=${PASSO * 2.4}`)
      .call(() => { conta.textContent = '0'; });

    ScrollTrigger.create({
      trigger: '.wa-demo__stage', start: 'top 75%', end: 'bottom 15%',
      onEnter: () => waTl.play(), onEnterBack: () => waTl.play(),
      onLeave: () => waTl.pause(), onLeaveBack: () => waTl.pause(),
    });
  }

  /* ---- 5. Fechamento: o chapéu cai de novo + frase palavra por palavra ---- */
  const fech = gsap.timeline({ scrollTrigger: { trigger: '.fechamento', start: 'top 65%', once: true } });
  if (reduce) {
    fech.set(fechWords, { yPercent: 0 });
  } else {
    fech.fromTo('.fechamento__chapeu', { y: -220, rotation: -30, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 1.3, ease: 'bounce.out' })
      .to('.fechamento__chapeu', { rotation: POUSO, duration: 1.5, ease: 'elastic.out(1, 0.4)' }, '<')
      .fromTo(fechWords, { yPercent: 115 }, { yPercent: 0, duration: 0.8, stagger: 0.04, ease: 'power3.out' }, '<0.2')
      .from('.fechamento__acoes > *', { autoAlpha: 0, y: 20, duration: 0.6, stagger: 0.1 }, '-=0.4');
  }

  window.addEventListener('load', () => ScrollTrigger.refresh());
})();
