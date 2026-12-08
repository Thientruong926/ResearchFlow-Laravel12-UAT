(() => {
    const overlay = document.querySelector('[data-rf-intro]');
    const configEl = document.getElementById('rf-intro-config');
    if (!overlay || !configEl) return;

    let config;
    try {
        config = JSON.parse(configEl.textContent);
    } catch {
        return;
    }

    const beats = Array.isArray(config.beats) ? config.beats : [];
    if (!beats.length) return;

    const STORAGE_KEY = 'rf_intro_seen_v2';
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

    const canvas = overlay.querySelector('[data-intro-canvas]');
    const titleScreen = overlay.querySelector('[data-intro-screen="title"]');
    const storyScreen = overlay.querySelector('[data-intro-screen="story"]');
    const ripple = overlay.querySelector('[data-intro-ripple]');
    const startBtn = overlay.querySelector('[data-intro-start]');
    const skipBtn = overlay.querySelector('[data-intro-skip]');
    const motionBtn = overlay.querySelector('[data-intro-motion]');
    const soundBtn = overlay.querySelector('[data-intro-sound]');
    const prevBtn = overlay.querySelector('[data-intro-prev]');
    const nextBtn = overlay.querySelector('[data-intro-next]');
    const nextLabel = overlay.querySelector('[data-intro-next-label]');
    const storyContent = overlay.querySelector('[data-intro-story-content]');
    const stepMeta = overlay.querySelector('[data-intro-step-meta]');
    const headingEl = overlay.querySelector('[data-intro-heading]');
    const bodyEl = overlay.querySelector('[data-intro-body]');
    const statsWrap = overlay.querySelector('[data-intro-stats]');
    const progressFill = overlay.querySelector('[data-intro-progress]');
    const clockEl = overlay.querySelector('[data-intro-clock]');
    const chaptersWrap = overlay.querySelector('[data-intro-chapters]');
    const scenes = [...overlay.querySelectorAll('[data-intro-scene]')];
    const replayBtns = [...document.querySelectorAll('[data-intro-replay]')];

    const totalDurationMs = beats.reduce((sum, b) => sum + (Number(b.durationMs) || 8500), 0);

    let stage = 'title'; // 'title' | 'story'
    let beatIndex = 0;
    let isPaused = reduceMotion.matches;
    let soundEnabled = true;
    let beatTimer = null;
    let progressRaf = null;
    let typeTimer = null;
    let beatStartedAt = 0;
    let beatDuration = 8500;

    function formatClock(ms) {
        const totalSec = Math.max(0, Math.round(ms / 1000));
        const m = String(Math.floor(totalSec / 60)).padStart(2, '0');
        const s = String(totalSec % 60).padStart(2, '0');
        return `${m}:${s}`;
    }

    function elapsedBeforeBeat(idx) {
        let sum = 0;
        for (let i = 0; i < idx; i++) {
            sum += Number(beats[i]?.durationMs) || 8500;
        }
        return sum;
    }

    /* ------------------------------------------------------------
     * 1) Procedural Web Audio Soundtrack (Soft Ghibli-like Chimes)
     * ------------------------------------------------------------ */
    const soundEngine = (() => {
        let ctx = null;
        let master = null;
        let loopTimer = null;
        let noteStep = 0;

        // Warm pentatonic melodies per act (Hz)
        const actScales = [
            [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5], // C major pentatonic (Dawn)
            [587.33, 659.25, 739.99, 880.0, 987.77, 1174.66], // D major pentatonic (Rainbow)
            [493.88, 587.33, 659.25, 739.99, 880.0, 987.77], // E minor / Dorian shimmer (Digital)
            [440.0, 523.25, 587.33, 659.25, 783.99, 880.0],  // A minor dreamy (Twilight)
            [523.25, 659.25, 783.99, 987.77, 1046.5, 1318.5], // Cmaj7 uplifting (Portal)
        ];

        function ensureContext() {
            if (!soundEnabled) return null;
            const AudioCtx = window.AudioContext || window.webkitAudioContext;
            if (!AudioCtx) return null;
            if (!ctx) {
                ctx = new AudioCtx();
                master = ctx.createGain();
                master.gain.value = 0.14;
                master.connect(ctx.destination);
            }
            if (ctx.state === 'suspended') {
                ctx.resume().catch(() => {});
            }
            return ctx;
        }

        function playTone(freq, duration = 1.4, volume = 0.25, type = 'sine', delay = 0) {
            const c = ensureContext();
            if (!c || !master || !soundEnabled) return;
            const now = c.currentTime + delay;
            const osc = c.createOscillator();
            const gain = c.createGain();
            osc.type = type;
            osc.frequency.setValueAtTime(freq, now);

            gain.gain.setValueAtTime(0.0001, now);
            gain.gain.exponentialRampToValueAtTime(Math.max(0.001, volume), now + 0.04);
            gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

            osc.connect(gain);
            gain.connect(master);
            osc.start(now);
            osc.stop(now + duration + 0.05);
        }

        function playChime(actIdx = 0) {
            if (!soundEnabled) return;
            const scale = actScales[actIdx % actScales.length];
            playTone(scale[0] * 0.5, 2.2, 0.22, 'triangle', 0);
            playTone(scale[2], 1.5, 0.2, 'sine', 0.07);
            playTone(scale[4], 1.7, 0.18, 'sine', 0.16);
        }

        function playSparkle() {
            if (!soundEnabled) return;
            const freqs = [1046.5, 1174.66, 1318.5, 1567.98];
            const pick = freqs[Math.floor(Math.random() * freqs.length)];
            playTone(pick, 0.7, 0.16, 'sine', 0);
            playTone(pick * 1.5, 0.55, 0.09, 'triangle', 0.05);
        }

        function startAmbient() {
            stopAmbient();
            if (!soundEnabled) return;
            ensureContext();
            loopTimer = setInterval(() => {
                if (!soundEnabled || isPaused || overlay.hidden || stage !== 'story') return;
                const scale = actScales[beatIndex % actScales.length];
                const pattern = [0, 2, 4, 3, 5, 2, 1, 4];
                const note = scale[pattern[noteStep % pattern.length]];
                playTone(note, 1.8, 0.16, 'sine', 0);
                if (noteStep % 4 === 0) {
                    playTone(scale[0] * 0.5, 3.0, 0.14, 'triangle', 0.02);
                }
                noteStep++;
            }, 950);
        }

        function stopAmbient() {
            if (loopTimer) {
                clearInterval(loopTimer);
                loopTimer = null;
            }
        }

        return { playChime, playSparkle, startAmbient, stopAmbient };
    })();

    /* ------------------------------------------------------------
     * 2) 60fps Canvas World: Stars, Fireflies, Shooting Stars, Click Bursts
     * ------------------------------------------------------------ */
    const skyCanvas = (() => {
        if (!canvas) return { start() {}, stop() {}, burst() {} };
        const ctx = canvas.getContext('2d');
        if (!ctx) return { start() {}, stop() {}, burst() {} };

        let raf = null;
        let width = 0;
        let height = 0;
        let stars = [];
        let fireflies = [];
        let shootingStars = [];
        let bursts = [];
        let lastShootAt = 0;

        function resize() {
            const dpr = Math.min(window.devicePixelRatio || 1, 2);
            width = window.innerWidth;
            height = window.innerHeight;
            canvas.width = Math.floor(width * dpr);
            canvas.height = Math.floor(height * dpr);
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

            stars = Array.from({ length: 62 }, () => ({
                x: Math.random() * width,
                y: Math.random() * height * 0.78,
                r: Math.random() * 1.6 + 0.5,
                phase: Math.random() * Math.PI * 2,
                speed: Math.random() * 0.025 + 0.01,
            }));

            fireflies = Array.from({ length: 26 }, () => ({
                x: Math.random() * width,
                y: Math.random() * height,
                vx: (Math.random() - 0.5) * 0.45,
                vy: -(Math.random() * 0.42 + 0.15),
                r: Math.random() * 2.8 + 1.4,
                hue: [52, 84, 165, 198][Math.floor(Math.random() * 4)],
                alpha: Math.random() * 0.5 + 0.35,
            }));
        }

        function burst(x, y) {
            for (let i = 0; i < 16; i++) {
                const angle = (Math.PI * 2 * i) / 16 + (Math.random() - 0.5) * 0.25;
                const speed = Math.random() * 3.2 + 1.4;
                bursts.push({
                    x,
                    y,
                    vx: Math.cos(angle) * speed,
                    vy: Math.sin(angle) * speed,
                    r: Math.random() * 2.6 + 1.2,
                    life: 1,
                    color: ['#fff7b8', '#deefae', '#9ceeff', '#ffd4a3'][i % 4],
                });
            }
        }

        function frame(now) {
            if (overlay.hidden) {
                raf = null;
                return;
            }
            ctx.clearRect(0, 0, width, height);

            // Twinkling stars
            stars.forEach((s) => {
                if (!isPaused) s.phase += s.speed;
                const alpha = 0.25 + 0.65 * (0.5 + 0.5 * Math.sin(s.phase));
                ctx.fillStyle = `rgba(255, 253, 232, ${alpha.toFixed(2)})`;
                ctx.beginPath();
                ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
                ctx.fill();
            });

            // Floating fireflies / glowing pollen
            fireflies.forEach((f) => {
                if (!isPaused) {
                    f.x += f.vx + Math.sin(now * 0.001 + f.r) * 0.18;
                    f.y += f.vy;
                    if (f.y < -12) {
                        f.y = height + 10;
                        f.x = Math.random() * width;
                    }
                    if (f.x < -12) f.x = width + 10;
                    if (f.x > width + 12) f.x = -10;
                }
                const grad = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.r * 3.5);
                grad.addColorStop(0, `hsla(${f.hue}, 95%, 86%, ${f.alpha})`);
                grad.addColorStop(1, `hsla(${f.hue}, 95%, 86%, 0)`);
                ctx.fillStyle = grad;
                ctx.beginPath();
                ctx.arc(f.x, f.y, f.r * 3.5, 0, Math.PI * 2);
                ctx.fill();
            });

            // Occasional shooting stars
            if (!isPaused && now - lastShootAt > 4600) {
                lastShootAt = now;
                shootingStars.push({
                    x: Math.random() * width * 0.7 + width * 0.15,
                    y: Math.random() * height * 0.28 + 20,
                    vx: 7.5 + Math.random() * 3,
                    vy: 2.8 + Math.random() * 1.6,
                    life: 1,
                });
            }

            shootingStars = shootingStars.filter((st) => {
                if (!isPaused) {
                    st.x += st.vx;
                    st.y += st.vy;
                    st.life -= 0.022;
                }
                if (st.life <= 0) return false;
                const grad = ctx.createLinearGradient(st.x, st.y, st.x - st.vx * 9, st.y - st.vy * 9);
                grad.addColorStop(0, `rgba(255, 250, 210, ${st.life.toFixed(2)})`);
                grad.addColorStop(1, 'rgba(255, 250, 210, 0)');
                ctx.strokeStyle = grad;
                ctx.lineWidth = 2.2;
                ctx.beginPath();
                ctx.moveTo(st.x, st.y);
                ctx.lineTo(st.x - st.vx * 9, st.y - st.vy * 9);
                ctx.stroke();
                return true;
            });

            // Interactive sparkle bursts
            bursts = bursts.filter((b) => {
                b.x += b.vx;
                b.y += b.vy;
                b.vx *= 0.96;
                b.vy *= 0.96;
                b.life -= 0.025;
                if (b.life <= 0) return false;
                ctx.globalAlpha = Math.max(0, b.life);
                ctx.fillStyle = b.color;
                ctx.beginPath();
                ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
                ctx.fill();
                ctx.globalAlpha = 1;
                return true;
            });

            raf = requestAnimationFrame(frame);
        }

        function start() {
            if (reduceMotion.matches) return;
            resize();
            window.addEventListener('resize', resize);
            if (!raf) raf = requestAnimationFrame(frame);
        }

        function stop() {
            window.removeEventListener('resize', resize);
            if (raf) {
                cancelAnimationFrame(raf);
                raf = null;
            }
        }

        return { start, stop, burst };
    })();

    /* ------------------------------------------------------------
     * 3) Cinematic 5-Act State Machine
     * ------------------------------------------------------------ */
    function clearTimers() {
        if (beatTimer) {
            clearTimeout(beatTimer);
            beatTimer = null;
        }
        if (progressRaf) {
            cancelAnimationFrame(progressRaf);
            progressRaf = null;
        }
        if (typeTimer) {
            clearInterval(typeTimer);
            typeTimer = null;
        }
    }

    function updateMotionButton() {
        if (!motionBtn) return;
        overlay.classList.toggle('is-paused', isPaused);
        motionBtn.setAttribute('aria-pressed', String(isPaused));
        motionBtn.textContent = isPaused ? '▶ Tiếp tục' : '❚❚ Tạm dừng';
    }

    function updateSoundButton() {
        if (!soundBtn) return;
        soundBtn.setAttribute('aria-pressed', String(soundEnabled));
        soundBtn.textContent = soundEnabled ? '🔊 Âm thanh' : '🔇 Đã tắt tiếng';
    }

    function buildChapters() {
        if (!chaptersWrap) return;
        chaptersWrap.innerHTML = '';
        beats.forEach((beat, idx) => {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'rf-cinema__chapter';
            btn.setAttribute('role', 'tab');
            btn.textContent = `${idx + 1}. ${beat.chapter || `Hồi ${idx + 1}`}`;
            btn.addEventListener('click', () => goToBeat(idx));
            chaptersWrap.append(btn);
        });
    }

    function renderStats(stats) {
        statsWrap.innerHTML = '';
        if (!Array.isArray(stats) || !stats.length) {
            statsWrap.hidden = true;
            return;
        }
        stats.forEach((item) => {
            const card = document.createElement('div');
            card.className = 'rf-intro__stat';

            const label = document.createElement('span');
            label.className = 'rf-intro__stat-label';
            label.textContent = `${item.icon ? item.icon + ' ' : ''}${item.label || ''}`;

            const value = document.createElement('span');
            value.className = 'rf-intro__stat-value';
            value.textContent = item.value || '';

            card.append(label, value);
            statsWrap.append(card);
        });
        statsWrap.hidden = false;
    }

    function revealSubtitle(text) {
        if (typeTimer) {
            clearInterval(typeTimer);
            typeTimer = null;
        }
        if (reduceMotion.matches || isPaused || !text) {
            bodyEl.textContent = text || '';
            return;
        }
        const words = text.split(' ');
        let i = 0;
        bodyEl.textContent = '';
        typeTimer = setInterval(() => {
            i++;
            bodyEl.textContent = words.slice(0, i).join(' ');
            if (i >= words.length) {
                clearInterval(typeTimer);
                typeTimer = null;
            }
        }, 72);
    }

    function restartSceneAnimation(svg) {
        // Clone-retrigger CSS animations cleanly on each visit
        svg.style.animation = 'none';
        void svg.offsetWidth;
        svg.style.animation = '';
        svg.querySelectorAll('.rf-arc, .rf-piece, .rf-s-pop').forEach((el) => {
            el.style.animation = 'none';
            void el.offsetWidth;
            el.style.animation = '';
        });
    }

    function startBeatAutoAdvance(beat) {
        if (beatTimer) clearTimeout(beatTimer);
        if (progressRaf) cancelAnimationFrame(progressRaf);

        const isLast = beatIndex === beats.length - 1;
        beatDuration = Number(beat.durationMs) || 8500;
        const baseElapsed = elapsedBeforeBeat(beatIndex);

        if (isPaused || reduceMotion.matches) {
            const pct = Math.min(100, Math.round(((baseElapsed + beatDuration) / totalDurationMs) * 100));
            progressFill.style.width = `${pct}%`;
            if (clockEl) clockEl.textContent = `${formatClock(baseElapsed)} / ${formatClock(totalDurationMs)}`;
            return;
        }

        beatStartedAt = performance.now();
        const tick = (now) => {
            const elapsed = Math.min(beatDuration, now - beatStartedAt);
            const totalNow = baseElapsed + elapsed;
            const ratio = Math.min(1, totalNow / totalDurationMs);
            progressFill.style.width = `${(ratio * 100).toFixed(1)}%`;
            if (clockEl) {
                clockEl.textContent = `${formatClock(totalNow)} / ${formatClock(totalDurationMs)}`;
            }
            if (elapsed < beatDuration && !isPaused && stage === 'story') {
                progressRaf = requestAnimationFrame(tick);
            }
        };
        progressRaf = requestAnimationFrame(tick);

        if (!isLast) {
            beatTimer = setTimeout(() => {
                if (stage === 'story' && !isPaused && beatIndex < beats.length - 1) {
                    goToBeat(beatIndex + 1);
                }
            }, beatDuration);
        }
    }

    function goToBeat(index) {
        beatIndex = Math.max(0, Math.min(beats.length - 1, index));
        const beat = beats[beatIndex];
        const isLast = beatIndex === beats.length - 1;

        overlay.dataset.sky = beat.sky || 'dawn';
        stepMeta.textContent = `${beat.kicker || 'Giới thiệu'} · ${beatIndex + 1}/${beats.length}`;
        headingEl.textContent = beat.heading || '';
        revealSubtitle(beat.body || '');
        renderStats(beat.stats);

        const targetScene = beat.scene || 'book-dawn';
        scenes.forEach((svg) => {
            const active = svg.dataset.introScene === targetScene;
            svg.hidden = !active;
            if (active) restartSceneAnimation(svg);
        });

        if (chaptersWrap) {
            [...chaptersWrap.children].forEach((btn, idx) => {
                btn.setAttribute('aria-selected', String(idx === beatIndex));
            });
        }

        prevBtn.hidden = beatIndex === 0;
        nextLabel.textContent = isLast
            ? (config.enterLabel || 'Bước vào khảo sát')
            : (config.nextLabel || 'Hồi tiếp theo');

        storyContent.classList.remove('is-switching');
        void storyContent.offsetWidth;
        storyContent.classList.add('is-switching');

        soundEngine.playChime(beatIndex);
        startBeatAutoAdvance(beat);
    }

    function showTitle() {
        clearTimers();
        soundEngine.stopAmbient();
        stage = 'title';
        overlay.dataset.sky = 'title';
        overlay.classList.remove('is-cinema');
        titleScreen.hidden = false;
        storyScreen.hidden = true;
        startBtn?.focus({ preventScroll: true });
    }

    function startStory() {
        stage = 'story';
        overlay.classList.add('is-cinema');
        soundEngine.playChime(0);
        soundEngine.startAmbient();

        if (ripple && !reduceMotion.matches && !isPaused) {
            ripple.classList.remove('is-bursting');
            void ripple.offsetWidth;
            ripple.classList.add('is-bursting');
        }

        const delay = (reduceMotion.matches || isPaused) ? 0 : 280;
        setTimeout(() => {
            titleScreen.hidden = true;
            storyScreen.hidden = false;
            goToBeat(0);
            nextBtn?.focus({ preventScroll: true });
        }, delay);
    }

    function closeIntro(scrollToStart = true) {
        clearTimers();
        soundEngine.stopAmbient();
        skyCanvas.stop();
        try {
            sessionStorage.setItem(STORAGE_KEY, '1');
        } catch {
            // Ignore storage restrictions
        }

        overlay.classList.add('is-exiting');
        const finish = () => {
            overlay.hidden = true;
            overlay.classList.remove('is-exiting', 'is-cinema');
            document.body.classList.remove('rf-intro-lock');

            if (scrollToStart) {
                const startPanel = document.getElementById('start');
                if (startPanel) {
                    startPanel.scrollIntoView({
                        behavior: reduceMotion.matches ? 'auto' : 'smooth',
                        block: 'start',
                    });
                    startPanel.focus({ preventScroll: true });
                }
            }
        };

        if (reduceMotion.matches) {
            finish();
        } else {
            setTimeout(finish, 520);
        }
    }

    function openIntro(startImmediately = false) {
        overlay.hidden = false;
        overlay.classList.remove('is-exiting');
        document.body.classList.add('rf-intro-lock');
        updateMotionButton();
        updateSoundButton();
        skyCanvas.start();
        if (startImmediately) {
            startStory();
        } else {
            showTitle();
        }
    }

    // Parallax mouse movement & interactive sky click sparkles
    overlay.addEventListener('pointermove', (event) => {
        if (reduceMotion.matches || isPaused) return;
        const nx = (event.clientX / window.innerWidth) * 2 - 1;
        const ny = (event.clientY / window.innerHeight) * 2 - 1;
        overlay.style.setProperty('--px', nx.toFixed(3));
        overlay.style.setProperty('--py', ny.toFixed(3));
    });

    overlay.addEventListener('pointerdown', (event) => {
        if (event.target.closest('button, a')) return;
        skyCanvas.burst(event.clientX, event.clientY);
        soundEngine.playSparkle();
    });

    startBtn?.addEventListener('click', startStory);
    skipBtn?.addEventListener('click', () => closeIntro(true));

    prevBtn?.addEventListener('click', () => {
        if (beatIndex > 0) goToBeat(beatIndex - 1);
    });

    nextBtn?.addEventListener('click', () => {
        if (beatIndex < beats.length - 1) {
            goToBeat(beatIndex + 1);
        } else {
            closeIntro(true);
        }
    });

    motionBtn?.addEventListener('click', () => {
        isPaused = !isPaused;
        updateMotionButton();
        if (stage === 'story') {
            if (isPaused) {
                bodyEl.textContent = beats[beatIndex].body || '';
                clearTimers();
            } else {
                startBeatAutoAdvance(beats[beatIndex]);
            }
        }
    });

    soundBtn?.addEventListener('click', () => {
        soundEnabled = !soundEnabled;
        updateSoundButton();
        if (!soundEnabled) {
            soundEngine.stopAmbient();
        } else if (stage === 'story') {
            soundEngine.playSparkle();
            soundEngine.startAmbient();
        }
    });

    overlay.addEventListener('keydown', (event) => {
        if (overlay.hidden) return;
        if (event.key === 'Escape') {
            event.preventDefault();
            closeIntro(true);
        } else if (stage === 'story' && event.key === 'ArrowRight') {
            event.preventDefault();
            if (beatIndex < beats.length - 1) goToBeat(beatIndex + 1);
            else closeIntro(true);
        } else if (stage === 'story' && event.key === 'ArrowLeft' && beatIndex > 0) {
            event.preventDefault();
            goToBeat(beatIndex - 1);
        }
    });

    replayBtns.forEach((btn) => {
        btn.hidden = false;
        btn.addEventListener('click', () => openIntro(false));
    });

    buildChapters();
    updateMotionButton();
    updateSoundButton();

    let alreadySeen = false;
    try {
        alreadySeen = sessionStorage.getItem(STORAGE_KEY) === '1';
    } catch {
        alreadySeen = false;
    }

    const hasFormErrors = Boolean(document.querySelector('[data-start-errors]'));
    const hasAnchor = ['#start', '#nghien-cuu', '#lien-he'].includes(window.location.hash);

    if (!alreadySeen && !hasFormErrors && !hasAnchor) {
        openIntro(false);
    }
})();

/* Embedded Hero Video Reel Player (synced 45s preview when no MP4 file exists) */
(() => {
    const player = document.querySelector('[data-hero-video]');
    const reelDataEl = document.getElementById('rf-hero-reel-data');
    if (!player || !reelDataEl) return;

    let slides;
    try {
        slides = JSON.parse(reelDataEl.textContent);
    } catch {
        return;
    }
    if (!Array.isArray(slides) || !slides.length) return;

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const stage = player.querySelector('.rf-hero-video__reel-stage');
    const tagEl = player.querySelector('[data-reel-tag]');
    const titleEl = player.querySelector('[data-reel-title]');
    const captionEl = player.querySelector('[data-reel-caption]');
    const progressEl = player.querySelector('[data-reel-progress]');
    const timeEl = player.querySelector('[data-video-time]');
    const ctrlLabelEl = player.querySelector('[data-reel-ctrl-label]');
    const toggleBtns = [...player.querySelectorAll('[data-reel-toggle]')];
    const restartBtn = player.querySelector('[data-reel-restart]');

    const totalMs = slides.reduce((sum, s) => sum + (Number(s.durationMs) || 8500), 0);

    let index = 0;
    let playing = !reduceMotion.matches;
    let timerId = null;
    let rafId = null;
    let startedAt = 0;

    function formatClock(ms) {
        const sec = Math.max(0, Math.round(ms / 1000));
        return `${String(Math.floor(sec / 60)).padStart(2, '0')}:${String(sec % 60).padStart(2, '0')}`;
    }

    function beforeMs(idx) {
        let sum = 0;
        for (let i = 0; i < idx; i++) sum += Number(slides[i]?.durationMs) || 8500;
        return sum;
    }

    function stopTimers() {
        if (timerId) {
            clearTimeout(timerId);
            timerId = null;
        }
        if (rafId) {
            cancelAnimationFrame(rafId);
            rafId = null;
        }
    }

    function updateUiState() {
        player.classList.toggle('is-paused', !playing);
        if (ctrlLabelEl) ctrlLabelEl.textContent = playing ? '❚❚ Tạm dừng' : '▶ Phát tiếp';
    }

    function renderSlide(nextIndex) {
        stopTimers();
        index = ((nextIndex % slides.length) + slides.length) % slides.length;
        const slide = slides[index];
        const duration = Number(slide.durationMs) || 8500;
        const base = beforeMs(index);

        player.dataset.reelSky = slide.sky || 'dawn';
        if (tagEl) tagEl.textContent = slide.tag || '';
        if (titleEl) titleEl.textContent = slide.title || '';
        if (captionEl) captionEl.textContent = slide.caption || '';

        if (stage) {
            stage.classList.remove('is-switching');
            void stage.offsetWidth;
            stage.classList.add('is-switching');
        }

        if (!playing || reduceMotion.matches) {
            if (progressEl) {
                progressEl.style.width = `${Math.round(((base + duration) / totalMs) * 100)}%`;
            }
            if (timeEl) timeEl.textContent = `${formatClock(base)} / ${formatClock(totalMs)}`;
            return;
        }

        startedAt = performance.now();
        const tick = (now) => {
            const elapsed = Math.min(duration, now - startedAt);
            const totalNow = base + elapsed;
            if (progressEl) {
                progressEl.style.width = `${Math.min(100, (totalNow / totalMs) * 100).toFixed(1)}%`;
            }
            if (timeEl) {
                timeEl.textContent = `${formatClock(totalNow)} / ${formatClock(totalMs)}`;
            }
            if (elapsed < duration && playing) {
                rafId = requestAnimationFrame(tick);
            }
        };
        rafId = requestAnimationFrame(tick);

        timerId = setTimeout(() => {
            if (playing) renderSlide(index + 1);
        }, duration);
    }

    toggleBtns.forEach((btn) => {
        btn.addEventListener('click', () => {
            playing = !playing;
            updateUiState();
            renderSlide(index);
        });
    });

    restartBtn?.addEventListener('click', () => {
        playing = true;
        updateUiState();
        renderSlide(0);
    });

    updateUiState();
    renderSlide(0);
})();
