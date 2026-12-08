/* ============================================================================
 * Bé Mầm 3D — Real WebGL 3D Autonomous Companion for ResearchFlow
 * - Pure WebGL 3D mesh character (body, cheeks, glossy eyes, limbs, stem,
 *   2 bouncy leaves, and a 3D flower that blooms as the survey progresses)
 * - Autonomous roaming across Home, Survey, and Thank-You pages
 * - Expressive non-verbal actions: run, hop, twirl, wave, curious tilt,
 *   celebration dance, sparkle/petal bursts (zero text pop-ups!)
 * - Soft optional Web Audio marimba/chime feedback
 * ============================================================================ */
(() => {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (document.getElementById('rf-be-mam-root')) return;

    const STATE_KEY = 'rf_be_mam_state_v1';
    const SOUND_KEY = 'rf_be_mam_sound_v1';
    const HIDE_KEY = 'rf_be_mam_hidden_v1';

    /* ------------------------------------------------------------------------
     * 0) Tiny Mat4 & Vector Math for Real 3D WebGL Rendering
     * ------------------------------------------------------------------------ */
    function mat4Identity() {
        return new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);
    }

    function mat4Mul(a, b) {
        const out = new Float32Array(16);
        for (let c = 0; c < 4; c++) {
            const b0 = b[c * 4], b1 = b[c * 4 + 1], b2 = b[c * 4 + 2], b3 = b[c * 4 + 3];
            out[c * 4]     = a[0] * b0 + a[4] * b1 + a[8]  * b2 + a[12] * b3;
            out[c * 4 + 1] = a[1] * b0 + a[5] * b1 + a[9]  * b2 + a[13] * b3;
            out[c * 4 + 2] = a[2] * b0 + a[6] * b1 + a[10] * b2 + a[14] * b3;
            out[c * 4 + 3] = a[3] * b0 + a[7] * b1 + a[11] * b2 + a[15] * b3;
        }
        return out;
    }

    function mat4Perspective(fovRad, aspect, near, far) {
        const f = 1.0 / Math.tan(fovRad / 2);
        const nf = 1 / (near - far);
        return new Float32Array([
            f / aspect, 0, 0, 0,
            0, f, 0, 0,
            0, 0, (far + near) * nf, -1,
            0, 0, (2 * far * near) * nf, 0,
        ]);
    }

    function mat4Translate(m, x, y, z) {
        const t = mat4Identity();
        t[12] = x; t[13] = y; t[14] = z;
        return mat4Mul(m, t);
    }

    function mat4Scale(m, x, y, z) {
        const s = mat4Identity();
        s[0] = x; s[5] = y; s[10] = z;
        return mat4Mul(m, s);
    }

    function mat4RotateX(m, a) {
        const c = Math.cos(a), s = Math.sin(a);
        const r = new Float32Array([1, 0, 0, 0, 0, c, s, 0, 0, -s, c, 0, 0, 0, 0, 1]);
        return mat4Mul(m, r);
    }

    function mat4RotateY(m, a) {
        const c = Math.cos(a), s = Math.sin(a);
        const r = new Float32Array([c, 0, -s, 0, 0, 1, 0, 0, s, 0, c, 0, 0, 0, 0, 1]);
        return mat4Mul(m, r);
    }

    function mat4RotateZ(m, a) {
        const c = Math.cos(a), s = Math.sin(a);
        const r = new Float32Array([c, s, 0, 0, -s, c, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);
        return mat4Mul(m, r);
    }

    function createSphereGeometry(latBands = 20, lonBands = 24) {
        const positions = [];
        const normals = [];
        const indices = [];

        for (let lat = 0; lat <= latBands; lat++) {
            const theta = (lat * Math.PI) / latBands;
            const sinT = Math.sin(theta);
            const cosT = Math.cos(theta);
            for (let lon = 0; lon <= lonBands; lon++) {
                const phi = (lon * 2 * Math.PI) / lonBands;
                const x = Math.cos(phi) * sinT;
                const y = cosT;
                const z = Math.sin(phi) * sinT;
                positions.push(x, y, z);
                normals.push(x, y, z);
            }
        }

        for (let lat = 0; lat < latBands; lat++) {
            for (let lon = 0; lon < lonBands; lon++) {
                const first = lat * (lonBands + 1) + lon;
                const second = first + lonBands + 1;
                indices.push(first, second, first + 1);
                indices.push(second, second + 1, first + 1);
            }
        }

        return {
            positions: new Float32Array(positions),
            normals: new Float32Array(normals),
            indices: new Uint16Array(indices),
        };
    }

    // Sculpted 3D teardrop leaf geometry
    function createLeafGeometry(latBands = 14, lonBands = 16) {
        const positions = [];
        const normals = [];
        const indices = [];

        for (let lat = 0; lat <= latBands; lat++) {
            const v = lat / latBands; // 0 = base, 1 = tip
            const theta = v * Math.PI;
            const sinT = Math.sin(theta);
            // Taper sharply at tip, fuller near lower-middle
            const width = Math.pow(sinT, 0.72) * (1 - 0.35 * v);
            const thickness = 0.24 * sinT;
            const y = (v - 0.15) * 1.45;
            const archZ = Math.sin(v * Math.PI) * 0.16 - v * v * 0.14;

            for (let lon = 0; lon <= lonBands; lon++) {
                const phi = (lon * 2 * Math.PI) / lonBands;
                const x = Math.cos(phi) * width * 0.62;
                const z = Math.sin(phi) * thickness + archZ;
                positions.push(x, y, z);

                const nx = Math.cos(phi) * 0.7;
                const ny = (v - 0.5) * 0.35;
                const nz = Math.sin(phi) * 1.0;
                const len = Math.hypot(nx, ny, nz) || 1;
                normals.push(nx / len, ny / len, nz / len);
            }
        }

        for (let lat = 0; lat < latBands; lat++) {
            for (let lon = 0; lon < lonBands; lon++) {
                const first = lat * (lonBands + 1) + lon;
                const second = first + lonBands + 1;
                indices.push(first, second, first + 1);
                indices.push(second, second + 1, first + 1);
            }
        }

        return {
            positions: new Float32Array(positions),
            normals: new Float32Array(normals),
            indices: new Uint16Array(indices),
        };
    }

    /* ------------------------------------------------------------------------
     * 1) Soft Nintendo/Duolingo Web Audio Feedback (Zero external MP3s)
     * ------------------------------------------------------------------------ */
    let soundOn = true;
    try {
        soundOn = localStorage.getItem(SOUND_KEY) !== '0';
    } catch {}

    const sfx = (() => {
        let ctx = null;
        let combo = 0;
        const scale = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66];

        function getCtx() {
            if (!soundOn) return null;
            const AudioCtx = window.AudioContext || window.webkitAudioContext;
            if (!AudioCtx) return null;
            if (!ctx) ctx = new AudioCtx();
            if (ctx.state === 'suspended') ctx.resume().catch(() => {});
            return ctx;
        }

        function tone(freq, dur = 0.22, vol = 0.11, type = 'sine', delay = 0) {
            const c = getCtx();
            if (!c) return;
            const now = c.currentTime + delay;
            const osc = c.createOscillator();
            const gain = c.createGain();
            osc.type = type;
            osc.frequency.setValueAtTime(freq, now);
            gain.gain.setValueAtTime(0.0001, now);
            gain.gain.exponentialRampToValueAtTime(vol, now + 0.018);
            gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
            osc.connect(gain);
            gain.connect(c.destination);
            osc.start(now);
            osc.stop(now + dur + 0.03);
        }

        return {
            pop() {
                const freq = scale[combo % scale.length];
                combo++;
                tone(freq, 0.2, 0.1, 'sine', 0);
                tone(freq * 1.5, 0.15, 0.04, 'triangle', 0.03);
            },
            chirp() {
                tone(659.25, 0.14, 0.1, 'sine', 0);
                tone(987.77, 0.2, 0.09, 'sine', 0.07);
            },
            stepUp() {
                combo = 0;
                tone(523.25, 0.18, 0.1, 'sine', 0);
                tone(659.25, 0.18, 0.1, 'sine', 0.08);
                tone(783.99, 0.26, 0.11, 'sine', 0.16);
                tone(1046.5, 0.34, 0.09, 'triangle', 0.24);
            },
            celebrate() {
                [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => {
                    tone(f, 0.35, 0.09, 'sine', i * 0.085);
                });
            },
        };
    })();

    /* ------------------------------------------------------------------------
     * 2) Create Floating DOM Stage + Particle Layer + Tiny Toggle Pill
     * ------------------------------------------------------------------------ */
    const root = document.createElement('div');
    root.id = 'rf-be-mam-root';
    root.className = 'rf-bemam-root';
    root.innerHTML = `
        <canvas class="rf-bemam-fx" aria-hidden="true"></canvas>
        <div class="rf-bemam-actor" role="button" tabindex="0" aria-label="Bé Mầm đồng hành 3D — chạm để bé nhảy vui">
            <canvas class="rf-bemam-gl" width="320" height="320" aria-hidden="true"></canvas>
            <div class="rf-bemam-shadow" aria-hidden="true"></div>
        </div>
        <div class="rf-bemam-dock" role="group" aria-label="Điều khiển Bé Mầm">
            <button type="button" class="rf-bemam-btn" data-bemam-sound title="Bật/tắt âm thanh vui tai"></button>
            <button type="button" class="rf-bemam-btn" data-bemam-toggle title="Ẩn/hiện Bé Mầm 3D">🌱</button>
        </div>
    `;
    document.body.append(root);

    const fxCanvas = root.querySelector('.rf-bemam-fx');
    const fxCtx = fxCanvas.getContext('2d');
    const actorEl = root.querySelector('.rf-bemam-actor');
    const glCanvas = root.querySelector('.rf-bemam-gl');
    const shadowEl = root.querySelector('.rf-bemam-shadow');
    const soundBtn = root.querySelector('[data-bemam-sound]');
    const toggleBtn = root.querySelector('[data-bemam-toggle]');

    let isHidden = false;
    try {
        isHidden = localStorage.getItem(HIDE_KEY) === '1';
    } catch {}

    function syncControls() {
        soundBtn.textContent = soundOn ? '🔊' : '🔇';
        soundBtn.setAttribute('aria-pressed', String(soundOn));
        toggleBtn.setAttribute('aria-pressed', String(!isHidden));
        toggleBtn.classList.toggle('is-muted', isHidden);
        actorEl.hidden = isHidden;
    }

    soundBtn.addEventListener('click', () => {
        soundOn = !soundOn;
        try { localStorage.setItem(SOUND_KEY, soundOn ? '1' : '0'); } catch {}
        syncControls();
        if (soundOn) sfx.chirp();
    });

    toggleBtn.addEventListener('click', () => {
        isHidden = !isHidden;
        try { localStorage.setItem(HIDE_KEY, isHidden ? '1' : '0'); } catch {}
        syncControls();
        if (!isHidden) {
            triggerAction('joy', 1.15);
            spawnParticles(pos.x, pos.y - 26, 12, 'leaf');
            sfx.chirp();
        }
    });

    /* ------------------------------------------------------------------------
     * 3) Real WebGL 3D Soft-Clay Renderer for Bé Mầm
     * ------------------------------------------------------------------------ */
    function initWebGLRenderer(canvas) {
        const gl = canvas.getContext('webgl', {
            alpha: true,
            antialias: true,
            premultipliedAlpha: false,
            powerPreference: 'default',
        });
        if (!gl) return null;

        const vsSource = `
            attribute vec3 aPos;
            attribute vec3 aNorm;
            uniform mat4 uProj;
            uniform mat4 uModel;
            varying vec3 vNormal;
            varying vec3 vWorldPos;
            void main() {
                vec4 worldPos = uModel * vec4(aPos, 1.0);
                vWorldPos = worldPos.xyz;
                vNormal = normalize(mat3(uModel) * aNorm);
                gl_Position = uProj * worldPos;
            }
        `;

        const fsSource = `
            precision mediump float;
            varying vec3 vNormal;
            varying vec3 vWorldPos;
            uniform vec3 uColor;
            uniform vec3 uSpecColor;
            uniform float uShininess;
            uniform float uRimStrength;
            uniform float uUnlit;
            void main() {
                vec3 N = normalize(vNormal);
                if (uUnlit > 0.5) {
                    gl_FragColor = vec4(uColor, 1.0);
                    return;
                }
                vec3 L1 = normalize(vec3(0.55, 0.85, 0.95));   // Warm key sun light
                vec3 L2 = normalize(vec3(-0.75, 0.25, 0.45));  // Soft cool fill light
                vec3 V = normalize(vec3(0.0, 0.2, 5.2) - vWorldPos);

                float diff1 = max(dot(N, L1), 0.0);
                float wrapDiff = max((dot(N, L1) + 0.42) / 1.42, 0.0);
                float diff2 = max(dot(N, L2), 0.0);
                float hemi = N.y * 0.5 + 0.5;

                // Soft Pixar/clay ambient + wrap diffuse
                vec3 ambient = mix(vec3(0.28, 0.36, 0.30), vec3(0.54, 0.62, 0.54), hemi);
                vec3 lit = uColor * (ambient + wrapDiff * 0.62 + diff2 * 0.22);

                // Glossy highlight
                vec3 H = normalize(L1 + V);
                float spec = pow(max(dot(N, H), 0.0), uShininess);
                lit += uSpecColor * spec * 0.45;

                // Fresh pastel rim light around silhouette
                float rim = pow(1.0 - max(dot(N, V), 0.0), 2.6);
                lit += vec3(0.92, 0.99, 0.82) * rim * uRimStrength;

                // Gentle warm bounce from bottom
                lit += vec3(0.18, 0.22, 0.12) * max(-N.y, 0.0) * 0.25;

                gl_FragColor = vec4(clamp(lit, 0.0, 1.0), 1.0);
            }
        `;

        function compile(type, src) {
            const sh = gl.createShader(type);
            gl.shaderSource(sh, src);
            gl.compileShader(sh);
            return sh;
        }

        const prog = gl.createProgram();
        gl.attachShader(prog, compile(gl.VERTEX_SHADER, vsSource));
        gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, fsSource));
        gl.linkProgram(prog);
        gl.useProgram(prog);

        const aPos = gl.getAttribLocation(prog, 'aPos');
        const aNorm = gl.getAttribLocation(prog, 'aNorm');
        const uProj = gl.getUniformLocation(prog, 'uProj');
        const uModel = gl.getUniformLocation(prog, 'uModel');
        const uColor = gl.getUniformLocation(prog, 'uColor');
        const uSpecColor = gl.getUniformLocation(prog, 'uSpecColor');
        const uShininess = gl.getUniformLocation(prog, 'uShininess');
        const uRimStrength = gl.getUniformLocation(prog, 'uRimStrength');
        const uUnlit = gl.getUniformLocation(prog, 'uUnlit');

        function uploadMesh(geom) {
            const posBuf = gl.createBuffer();
            gl.bindBuffer(gl.ARRAY_BUFFER, posBuf);
            gl.bufferData(gl.ARRAY_BUFFER, geom.positions, gl.STATIC_DRAW);

            const normBuf = gl.createBuffer();
            gl.bindBuffer(gl.ARRAY_BUFFER, normBuf);
            gl.bufferData(gl.ARRAY_BUFFER, geom.normals, gl.STATIC_DRAW);

            const idxBuf = gl.createBuffer();
            gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, idxBuf);
            gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, geom.indices, gl.STATIC_DRAW);

            return { posBuf, normBuf, idxBuf, count: geom.indices.length };
        }

        const sphere = uploadMesh(createSphereGeometry(20, 24));
        const leaf = uploadMesh(createLeafGeometry(14, 16));
        // Wide comfortable FOV + pulled-back camera so leaves/flower never clip even at peak jump
        const proj = mat4Perspective((42 * Math.PI) / 180, 1, 0.1, 30);

        gl.enable(gl.DEPTH_TEST);
        gl.enable(gl.CULL_FACE);
        gl.viewport(0, 0, canvas.width, canvas.height);

        let boundMesh = null;
        function drawPart(mesh, model, color, opts = {}) {
            if (boundMesh !== mesh) {
                boundMesh = mesh;
                gl.bindBuffer(gl.ARRAY_BUFFER, mesh.posBuf);
                gl.enableVertexAttribArray(aPos);
                gl.vertexAttribPointer(aPos, 3, gl.FLOAT, false, 0, 0);

                gl.bindBuffer(gl.ARRAY_BUFFER, mesh.normBuf);
                gl.enableVertexAttribArray(aNorm);
                gl.vertexAttribPointer(aNorm, 3, gl.FLOAT, false, 0, 0);

                gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, mesh.idxBuf);
            }
            gl.uniformMatrix4fv(uModel, false, model);
            gl.uniform3fv(uColor, color);
            gl.uniform3fv(uSpecColor, opts.spec || [1.0, 1.0, 0.96]);
            gl.uniform1f(uShininess, opts.shine ?? 28.0);
            gl.uniform1f(uRimStrength, opts.rim ?? 0.34);
            gl.uniform1f(uUnlit, opts.unlit ? 1.0 : 0.0);
            gl.drawElements(gl.TRIANGLES, mesh.count, gl.UNSIGNED_SHORT, 0);
        }

        const C_BODY = [0.76, 0.93, 0.56];      // Fresh pastel sprout green
        const C_BELLY = [0.95, 0.98, 0.87];     // Creamy warm belly
        const C_LEAF_L = [0.34, 0.72, 0.42];    // Lush leaf green
        const C_LEAF_R = [0.46, 0.80, 0.44];    // Lighter young leaf
        const C_STEM = [0.24, 0.56, 0.34];
        const C_FEET = [0.23, 0.50, 0.34];      // Forest green cute stubby feet
        const C_EYE = [0.09, 0.16, 0.13];       // Deep glossy espresso-forest eyes
        const C_WHITE = [1.0, 1.0, 1.0];
        const C_CHEEK = [1.0, 0.63, 0.71];      // Rosy blush cheeks
        const C_PETAL = [1.0, 0.95, 0.64];      // Warm sunny flower petals
        const C_PETAL_PINK = [1.0, 0.80, 0.86]; // Soft blush petal accent
        const C_FLOWER_CORE = [1.0, 0.68, 0.32];

        return function render(p) {
            gl.clearColor(0, 0, 0, 0);
            gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
            gl.uniformMatrix4fv(uProj, false, proj);

            // Pulled back to z=-6.7 and lowered to y=-0.52 for ample headroom above leaves & flower
            let rootM = mat4Translate(mat4Identity(), 0, -0.52 + p.hopY, -6.7);
            rootM = mat4RotateY(rootM, p.yaw);
            rootM = mat4RotateZ(rootM, p.roll);
            rootM = mat4RotateX(rootM, p.pitch);

            // Squash & stretch for juicy Pixar-like bounce
            const bodyM = mat4Scale(rootM, p.squashX, p.squashY, p.squashX);

            // 1) Chubby teardrop-like 3D body
            drawPart(sphere, mat4Scale(mat4Translate(bodyM, 0, 0.05, 0), 0.92, 0.86, 0.86), C_BODY, { shine: 24, rim: 0.42 });
            // Soft cream tummy patch
            drawPart(sphere, mat4Scale(mat4Translate(bodyM, 0, -0.15, 0.44), 0.56, 0.48, 0.50), C_BELLY, { shine: 16, rim: 0.18 });

            // 2) Articulated cute feet (alternate kick while running)
            const legL = mat4Translate(rootM, -0.34, -0.74 + Math.max(0, p.walkSin) * 0.16, p.walkSin * 0.24);
            drawPart(sphere, mat4Scale(mat4RotateX(legL, p.walkSin * 0.45), 0.23, 0.17, 0.29), C_FEET, { shine: 22, rim: 0.24 });

            const legR = mat4Translate(rootM, 0.34, -0.74 + Math.max(0, -p.walkSin) * 0.16, -p.walkSin * 0.24);
            drawPart(sphere, mat4Scale(mat4RotateX(legR, -p.walkSin * 0.45), 0.23, 0.17, 0.29), C_FEET, { shine: 22, rim: 0.24 });

            // 3) Articulated waving arms
            const armLBase = mat4Translate(bodyM, -0.84, -0.02 + p.armLift * 0.24, 0.12);
            const armLM = mat4RotateZ(mat4RotateX(armLBase, -p.walkSin * 0.45), 0.55 + p.armWaveL + p.armLift * 0.95);
            drawPart(sphere, mat4Scale(armLM, 0.21, 0.30, 0.20), C_BODY, { shine: 20, rim: 0.35 });

            const armRBase = mat4Translate(bodyM, 0.84, -0.02 + p.armLift * 0.24, 0.12);
            const armRM = mat4RotateZ(mat4RotateX(armRBase, p.walkSin * 0.45), -0.55 - p.armWaveR - p.armLift * 0.95);
            drawPart(sphere, mat4Scale(armRM, 0.21, 0.30, 0.20), C_BODY, { shine: 20, rim: 0.35 });

            // 4) Face: Glossy 3D eyes + catchlights + rosy cheeks + smile
            const eyeScaleY = p.happyEyes ? 0.065 : (p.blink ? 0.035 : 0.16);
            const eyeTilt = p.happyEyes ? 0.22 : 0;
            const eyeShiftX = p.lookX * 0.05;
            const eyeShiftY = p.lookY * 0.04;

            [-1, 1].forEach((side) => {
                const ex = side * 0.31 + eyeShiftX;
                const ey = 0.14 + eyeShiftY;
                const ez = 0.77;
                let eyeM = mat4Translate(bodyM, ex, ey, ez);
                eyeM = mat4RotateZ(eyeM, side * -eyeTilt);
                drawPart(sphere, mat4Scale(eyeM, 0.135, eyeScaleY, 0.085), C_EYE, { shine: 90, rim: 0.08 });

                if (!p.blink && !p.happyEyes) {
                    // Big sparkly catchlight
                    const hl1 = mat4Translate(bodyM, ex + 0.045, ey + 0.055, ez + 0.075);
                    drawPart(sphere, mat4Scale(hl1, 0.046, 0.046, 0.025), C_WHITE, { unlit: true });
                    // Tiny second catchlight
                    const hl2 = mat4Translate(bodyM, ex - 0.04, ey - 0.045, ez + 0.07);
                    drawPart(sphere, mat4Scale(hl2, 0.022, 0.022, 0.015), C_WHITE, { unlit: true });
                }

                // Rosy 3D blush cheek
                const ck = mat4Translate(bodyM, side * 0.50, -0.02, 0.68);
                drawPart(sphere, mat4Scale(ck, 0.15, 0.095, 0.06), C_CHEEK, { shine: 12, rim: 0.1 });
            });

            // Tiny happy smile bead (widens slightly when joyful)
            const mouthW = p.happyEyes ? 0.13 : 0.075;
            const mouthH = p.happyEyes ? 0.075 : 0.038;
            const mouthM = mat4Translate(bodyM, 0, -0.04, 0.83);
            drawPart(sphere, mat4Scale(mouthM, mouthW, mouthH, 0.04), C_EYE, { shine: 30, rim: 0 });

            // 5) Springy 3D Stem + Two Sculpted Leaves angled gently outward so full silhouette stays crisp
            let stemBase = mat4Translate(bodyM, 0, 0.80, 0);
            stemBase = mat4RotateZ(stemBase, p.leafSwayZ);
            stemBase = mat4RotateX(stemBase, p.leafSwayX);
            drawPart(sphere, mat4Scale(mat4Translate(stemBase, 0, 0.13, 0), 0.075, 0.20, 0.075), C_STEM, { shine: 18, rim: 0.2 });

            const leafScale = 0.64 + p.growth * 0.16;
            const leafL = mat4RotateZ(mat4RotateY(mat4Translate(stemBase, -0.05, 0.25, 0), 0.32), 0.94 + p.leafFlap);
            drawPart(leaf, mat4Scale(leafL, leafScale, leafScale, leafScale), C_LEAF_L, { shine: 36, rim: 0.45 });

            const leafR = mat4RotateZ(mat4RotateY(mat4Translate(stemBase, 0.05, 0.25, 0), -0.32), -0.94 - p.leafFlap);
            drawPart(leaf, mat4Scale(leafR, leafScale * 0.92, leafScale * 0.92, leafScale * 0.92), C_LEAF_R, { shine: 36, rim: 0.45 });

            // 6) Growing 3D Flower Crown on Head (blooms from 0 -> 1 as survey progresses!)
            if (p.growth > 0.18) {
                const bloom = Math.min(1, (p.growth - 0.18) / 0.82);
                const flowerRoot = mat4RotateY(mat4Translate(stemBase, 0, 0.29, 0.03), p.flowerSpin);
                const coreS = 0.08 + bloom * 0.09;
                drawPart(sphere, mat4Scale(flowerRoot, coreS, coreS * 0.85, coreS), C_FLOWER_CORE, { shine: 42, rim: 0.3 });

                if (bloom > 0.15) {
                    const petalOpen = (bloom - 0.15) / 0.85;
                    const petalCount = 5;
                    for (let i = 0; i < petalCount; i++) {
                        const ang = (i * Math.PI * 2) / petalCount;
                        const px = Math.cos(ang) * (0.09 + petalOpen * 0.14);
                        const pz = Math.sin(ang) * (0.09 + petalOpen * 0.14);
                        const py = 0.03 + (1 - petalOpen) * 0.06;
                        const pm = mat4RotateY(mat4Translate(flowerRoot, px, py, pz), -ang);
                        const ps = 0.07 + petalOpen * 0.09;
                        const col = i % 2 === 0 ? C_PETAL : C_PETAL_PINK;
                        drawPart(sphere, mat4Scale(pm, ps * 1.15, ps * 0.52, ps * 0.85), col, { shine: 45, rim: 0.4 });
                    }
                }
            }
        };
    }

    const render3D = initWebGLRenderer(glCanvas);
    if (!render3D) {
        // Ultra-safe graceful fallback if WebGL is unavailable
        actorEl.classList.add('is-fallback');
        glCanvas.hidden = true;
    }

    /* ------------------------------------------------------------------------
     * 4) Cute Non-Verbal Particle FX Layer (Sparkles, Mini Leaves, Hearts)
     * ------------------------------------------------------------------------ */
    let particles = [];
    function resizeFx() {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        fxCanvas.width = Math.floor(window.innerWidth * dpr);
        fxCanvas.height = Math.floor(window.innerHeight * dpr);
        fxCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resizeFx();
    window.addEventListener('resize', resizeFx);

    function spawnParticles(x, y, count = 10, kind = 'sparkle') {
        if (reduceMotion.matches) return;
        const palette = kind === 'celebrate'
            ? ['#ff8e9e', '#ffe47a', '#9ee37d', '#82dcff', '#c9a6ff']
            : ['#fff49e', '#c6eb82', '#82e0aa', '#ffd1dc'];
        for (let i = 0; i < count; i++) {
            const ang = -Math.PI / 2 + (Math.random() - 0.5) * Math.PI * 1.7;
            const speed = (kind === 'celebrate' ? 3.5 : 2.2) + Math.random() * 2.8;
            particles.push({
                x: x + (Math.random() - 0.5) * 26,
                y: y + (Math.random() - 0.5) * 18,
                vx: Math.cos(ang) * speed,
                vy: Math.sin(ang) * speed - 1.2,
                size: 4 + Math.random() * 4.5,
                rot: Math.random() * Math.PI * 2,
                vrot: (Math.random() - 0.5) * 0.16,
                life: 1,
                decay: 0.016 + Math.random() * 0.014,
                color: palette[i % palette.length],
                shape: (i % 3 === 0) ? 'leaf' : (i % 3 === 1 ? 'star' : 'dot'),
            });
        }
    }

    function tickParticles() {
        fxCtx.clearRect(0, 0, window.innerWidth, window.innerHeight);
        if (!particles.length) return;
        particles = particles.filter((p) => {
            p.x += p.vx;
            p.y += p.vy;
            p.vy += 0.085;
            p.vx *= 0.985;
            p.rot += p.vrot;
            p.life -= p.decay;
            if (p.life <= 0) return false;

            fxCtx.save();
            fxCtx.globalAlpha = Math.max(0, p.life);
            fxCtx.translate(p.x, p.y);
            fxCtx.rotate(p.rot);
            fxCtx.fillStyle = p.color;

            if (p.shape === 'leaf') {
                fxCtx.beginPath();
                fxCtx.ellipse(0, 0, p.size * 1.1, p.size * 0.52, 0, 0, Math.PI * 2);
                fxCtx.fill();
            } else if (p.shape === 'star') {
                const s = p.size;
                fxCtx.beginPath();
                fxCtx.moveTo(0, -s);
                fxCtx.quadraticCurveTo(0, 0, s, 0);
                fxCtx.quadraticCurveTo(0, 0, 0, s);
                fxCtx.quadraticCurveTo(0, 0, -s, 0);
                fxCtx.quadraticCurveTo(0, 0, 0, -s);
                fxCtx.fill();
            } else {
                fxCtx.beginPath();
                fxCtx.arc(0, 0, p.size * 0.55, 0, Math.PI * 2);
                fxCtx.fill();
            }
            fxCtx.restore();
            return true;
        });
    }

    /* ------------------------------------------------------------------------
     * 5) Autonomous Roaming AI & Cute Expressive State Machine
     * ------------------------------------------------------------------------ */
    const isThanksPage = Boolean(document.querySelector('.rf-thanks'));
    const isSurveyPage = Boolean(document.querySelector('[data-survey]'));

    let saved = {};
    try {
        saved = JSON.parse(sessionStorage.getItem(STATE_KEY) || '{}') || {};
    } catch {}

    const vw = () => window.innerWidth;
    const vh = () => window.innerHeight;
    const clamp = (v, min, max) => Math.max(min, Math.min(max, v));

    const pos = {
        x: clamp(typeof saved.x === 'number' ? saved.x : vw() - 104, 84, vw() - 84),
        y: clamp(typeof saved.y === 'number' ? saved.y : vh() - 124, 108, vh() - 96),
    };
    const vel = { x: 0, y: 0 };
    const target = { x: pos.x, y: pos.y };
    const pointer = { x: vw() * 0.5, y: vh() * 0.5, active: false };

    let growth = isThanksPage ? 1.0 : clamp(Number(saved.growth) || 0.08, 0.08, 1);
    let targetGrowth = growth;

    let yaw = 0;
    let targetYaw = 0;
    let action = isThanksPage ? 'celebrate' : 'idle';
    let actionTimer = isThanksPage ? 2.6 : 0;
    let happyTimer = isThanksPage ? 3.2 : 0;
    let nextBlinkAt = performance.now() + 2600;
    let blinkUntil = 0;
    let walkPhase = 0;

    function saveState() {
        try {
            sessionStorage.setItem(STATE_KEY, JSON.stringify({
                x: Math.round(pos.x),
                y: Math.round(pos.y),
                growth: Number(targetGrowth.toFixed(2)),
            }));
        } catch {}
    }

    function pickCalmSideSpot(nearRect = null) {
        const w = vw();
        const h = vh();
        if (nearRect) {
            const preferRight = w - nearRect.right > 110;
            const preferLeft = nearRect.left > 110;
            const x = preferRight
                ? clamp(nearRect.right + 62, 84, w - 84)
                : (preferLeft ? clamp(nearRect.left - 62, 84, w - 84) : w - 88);
            const y = clamp(nearRect.top + Math.min(nearRect.height * 0.45, 90), 112, h - 98);
            return { x, y };
        }
        // Comfortable non-intrusive margin positions when transitioning steps
        const x = w >= 980 ? (pos.x < w / 2 ? w - 96 : 96) : w - 88;
        const y = clamp(h * 0.62, 120, h - 104);
        return { x, y };
    }

    function runTo(x, y, thenAction = 'joy', duration = 1.1) {
        target.x = clamp(x, 82, vw() - 82);
        target.y = clamp(y, 108, vh() - 94);
        action = 'run';
        actionTimer = duration;
        actorEl.dataset.queuedAction = thenAction;
    }

    function triggerAction(name, duration = 1.15) {
        action = name;
        actionTimer = duration;
        if (name === 'joy' || name === 'twirl' || name === 'celebrate' || name === 'wave') {
            happyTimer = Math.max(happyTimer, duration + 0.4);
        }
    }

    // Trigger 1: Khi bé được nhấp vào người
    function petBeMam() {
        const tricks = ['twirl', 'joy', 'wave'];
        const pick = tricks[Math.floor(Math.random() * tricks.length)];
        triggerAction(pick, 1.25);
        spawnParticles(pos.x, pos.y - 26, 14, pick === 'twirl' ? 'celebrate' : 'sparkle');
        sfx.chirp();
    }

    actorEl.addEventListener('click', (e) => {
        e.stopPropagation();
        petBeMam();
    });

    actorEl.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            petBeMam();
        }
    });

    window.addEventListener('pointermove', (e) => {
        pointer.x = e.clientX;
        pointer.y = e.clientY;
        pointer.active = true;
    }, { passive: true });

    window.addEventListener('beforeunload', saveState);

    // Trigger 2: Khi bấm "Bắt đầu khảo sát" trên trang chủ
    document.querySelectorAll('a[href="#start"]').forEach((link) => {
        link.addEventListener('click', () => {
            if (isHidden) return;
            const startPanel = document.getElementById('start');
            const dest = pickCalmSideSpot(startPanel?.getBoundingClientRect() || null);
            runTo(dest.x, dest.y, 'wave', 1.35);
            spawnParticles(pos.x, pos.y - 24, 12, 'sparkle');
            sfx.chirp();
        });
    });

    const startForm = document.querySelector('#start form');
    if (startForm) {
        startForm.addEventListener('submit', () => {
            try { sessionStorage.setItem('rf_be_mam_just_started', '1'); } catch {}
            sfx.stepUp();
            saveState();
        });
    }

    /* ------------------------------------------------------------------------
     * 6) Public Event Hooks for Exact Milestone Triggers Only
     * ------------------------------------------------------------------------ */
    window.BeMam3D = {
        setGrowth(ratio) {
            targetGrowth = clamp(Number(ratio) || 0.08, 0.08, 1);
            saveState();
        },
        // Trigger 3: Khi hoàn thành 1 câu hỏi (chỉ nhảy 1 lần tại chỗ, không chạy loạn xạ)
        reactAnswer(element, progressRatio) {
            if (typeof progressRatio === 'number') {
                targetGrowth = clamp(progressRatio, 0.12, 1);
            }
            sfx.pop();
            if (isHidden) return;
            triggerAction('joy', 0.95);
            spawnParticles(pos.x, pos.y - 24, 9, 'sparkle');
            saveState();
        },
        // Trigger 4: Khi bấm Tiếp theo để chuyển sang bước tiếp theo
        reactStepComplete(progressRatio) {
            if (typeof progressRatio === 'number') {
                targetGrowth = clamp(progressRatio, 0.2, 1);
            }
            sfx.stepUp();
            if (isHidden) return;
            const spot = pickCalmSideSpot();
            runTo(spot.x, spot.y, 'twirl', 1.35);
            spawnParticles(pos.x, pos.y - 28, 18, 'celebrate');
            saveState();
        },
        // Trigger 5: Khi hoàn thành khảo sát
        celebrate() {
            targetGrowth = 1.0;
            if (isHidden) return;
            triggerAction('celebrate', 2.8);
            spawnParticles(pos.x, pos.y - 28, 28, 'celebrate');
            sfx.celebrate();
            saveState();
        },
    };

    // Hide Bé Mầm gracefully only while the full-screen 5-act cinema overlay is open
    function isCinemaOpen() {
        const intro = document.querySelector('[data-rf-intro]');
        return Boolean(intro && !intro.hidden);
    }

    // Arrival reaction right after clicking "Tiếp tục đến phiếu khảo sát"
    if (isSurveyPage && !isHidden) {
        let justStarted = false;
        try {
            justStarted = sessionStorage.getItem('rf_be_mam_just_started') === '1';
            sessionStorage.removeItem('rf_be_mam_just_started');
        } catch {}
        if (justStarted) {
            const spot = pickCalmSideSpot();
            runTo(spot.x, spot.y, 'wave', 1.25);
        }
    }

    // Trigger 5: On Thank-You page, celebrate once joyfully then settle calmly
    if (isThanksPage && !isHidden) {
        setTimeout(() => {
            const spot = pickCalmSideSpot();
            runTo(spot.x, spot.y, 'celebrate', 2.8);
            spawnParticles(pos.x, pos.y - 24, 26, 'celebrate');
        }, 350);
    }

    syncControls();

    /* ------------------------------------------------------------------------
     * 7) 60fps Animation & Physics Loop
     * ------------------------------------------------------------------------ */
    let lastTime = performance.now();

    function loop(now) {
        const dt = Math.min(0.05, (now - lastTime) / 1000);
        lastTime = now;

        const cinemaActive = isCinemaOpen();
        root.classList.toggle('is-cinema-hidden', cinemaActive);

        if (!cinemaActive && !isHidden) {
            // Smooth flower growth
            growth += (targetGrowth - growth) * Math.min(1, dt * 4.5);

            // Blinking rhythm
            if (now >= nextBlinkAt) {
                blinkUntil = now + 135;
                nextBlinkAt = now + 2400 + Math.random() * 3400;
            }
            const isBlinking = now < blinkUntil;
            if (happyTimer > 0) happyTimer = Math.max(0, happyTimer - dt);

            // Movement towards target
            const dx = target.x - pos.x;
            const dy = target.y - pos.y;
            const dist = Math.hypot(dx, dy);

            if (dist > 6 && !reduceMotion.matches) {
                const speed = Math.min(265, Math.max(110, dist * 2.1));
                vel.x = (dx / dist) * speed;
                vel.y = (dy / dist) * speed;
                pos.x += vel.x * dt;
                pos.y += vel.y * dt;
                walkPhase += dt * 15;
                targetYaw = clamp(vel.x / 180, -1, 1) * 0.72;
                if (action !== 'run') action = 'run';
            } else {
                vel.x *= 0.75;
                vel.y *= 0.75;
                if (action === 'run') {
                    const queued = actorEl.dataset.queuedAction || 'hop';
                    actorEl.dataset.queuedAction = '';
                    triggerAction(queued, queued === 'celebrate' ? 2.5 : 1.15);
                    if (queued === 'joy' || queued === 'celebrate') {
                        spawnParticles(pos.x, pos.y - 24, queued === 'celebrate' ? 18 : 8, queued === 'celebrate' ? 'celebrate' : 'sparkle');
                    }
                }
            }

            // Return calmly to gentle breathing idle once any milestone action finishes (zero distracting random jumps!)
            if (action !== 'run' && action !== 'idle') {
                actionTimer -= dt;
                if (actionTimer <= 0) {
                    action = 'idle';
                    actionTimer = 0;
                }
            }

            // Look subtly toward pointer when stopped
            let lookX = 0;
            let lookY = 0;
            if (pointer.active && action !== 'run') {
                lookX = clamp((pointer.x - pos.x) / 260, -1, 1);
                lookY = clamp(-(pointer.y - pos.y) / 260, -1, 1);
                if (action === 'idle' || action === 'tilt') {
                    targetYaw = lookX * 0.42;
                }
            }

            // Compute expressive 3D pose from current action
            const t = now * 0.001;
            let hopY = 0;
            let squashX = 1;
            let squashY = 1;
            let roll = 0;
            let pitch = 0;
            let walkSin = 0;
            let armWaveL = 0;
            let armWaveR = 0;
            let armLift = 0;
            let leafSwayZ = Math.sin(t * 2.4) * 0.08;
            let leafSwayX = Math.cos(t * 1.9) * 0.05;
            let leafFlap = Math.sin(t * 3.1) * 0.06;

            if (action === 'run') {
                walkSin = Math.sin(walkPhase);
                hopY = Math.abs(Math.sin(walkPhase)) * 0.22;
                squashY = 1 + Math.sin(walkPhase * 2) * 0.06;
                squashX = 1 - Math.sin(walkPhase * 2) * 0.045;
                roll = -clamp(vel.x / 240, -1, 1) * 0.16 + Math.sin(walkPhase) * 0.06;
                pitch = 0.14;
                leafSwayZ = -clamp(vel.x / 220, -1, 1) * 0.28 + Math.sin(walkPhase) * 0.1;
                leafFlap = Math.sin(walkPhase) * 0.22;
            } else if (action === 'hop' || action === 'joy') {
                const f = action === 'joy' ? 9.5 : 6.2;
                const s = Math.abs(Math.sin(t * f));
                hopY = s * (action === 'joy' ? 0.52 : 0.28);
                squashY = 0.92 + s * 0.18;
                squashX = 1.06 - s * 0.1;
                armLift = action === 'joy' ? 0.85 : 0.35;
                leafFlap = s * 0.32;
                leafSwayZ = Math.sin(t * f) * 0.16;
            } else if (action === 'twirl') {
                targetYaw = yaw + dt * 9.5;
                hopY = 0.35 + Math.sin(t * 8) * 0.12;
                armLift = 0.75;
                leafFlap = 0.28;
                squashY = 1.08;
                squashX = 0.94;
            } else if (action === 'wave') {
                hopY = Math.abs(Math.sin(t * 4.5)) * 0.08;
                armWaveR = Math.sin(t * 14) * 0.55 + 0.55;
                armLift = 0.25;
                roll = -0.1;
                leafSwayZ = 0.14;
            } else if (action === 'tilt') {
                roll = Math.sin(t * 2.2) * 0.22;
                pitch = -0.08;
                leafSwayZ = roll * 0.9;
            } else if (action === 'celebrate') {
                const s = Math.abs(Math.sin(t * 8.5));
                hopY = s * 0.45;
                squashY = 0.92 + s * 0.18;
                squashX = 1.07 - s * 0.11;
                roll = Math.sin(t * 6.5) * 0.2;
                armLift = 0.92;
                armWaveL = Math.sin(t * 15) * 0.35;
                armWaveR = Math.cos(t * 15) * 0.35;
                leafFlap = s * 0.35;
            } else {
                // Breathing idle
                const br = Math.sin(t * 2.8);
                squashY = 1 + br * 0.032;
                squashX = 1 - br * 0.025;
                hopY = Math.max(0, br) * 0.03;
            }

            if (action !== 'twirl') {
                // Shortest-angle yaw lerp
                const diff = Math.atan2(Math.sin(targetYaw - yaw), Math.cos(targetYaw - yaw));
                yaw += diff * Math.min(1, dt * 8.5);
            } else {
                yaw = targetYaw;
            }

            // Position actor smoothly on screen (156x156 box centered on pos)
            const half = actorEl.offsetWidth * 0.5 || 78;
            actorEl.style.transform = `translate3d(${(pos.x - half).toFixed(1)}px, ${(pos.y - half).toFixed(1)}px, 0)`;

            // Ground shadow scales inversely with hop height
            const shadowScale = clamp(1 - hopY * 0.55, 0.48, 1.05);
            shadowEl.style.transform = `translateX(-50%) scale(${shadowScale.toFixed(2)})`;
            shadowEl.style.opacity = String(clamp(0.45 - hopY * 0.3, 0.14, 0.45).toFixed(2));

            if (render3D) {
                render3D({
                    hopY,
                    yaw,
                    roll,
                    pitch,
                    squashX,
                    squashY,
                    walkSin,
                    armWaveL,
                    armWaveR,
                    armLift,
                    leafSwayZ,
                    leafSwayX,
                    leafFlap,
                    lookX,
                    lookY,
                    blink: isBlinking,
                    happyEyes: happyTimer > 0 || action === 'joy' || action === 'celebrate' || action === 'twirl',
                    growth,
                    flowerSpin: t * 0.85,
                });
            }

            tickParticles();
        }

        requestAnimationFrame(loop);
    }

    requestAnimationFrame(loop);
})();
