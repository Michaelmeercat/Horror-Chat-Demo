// ============================================================
// EFFECTS ENGINE - Visual horror effects, sounds, overlays
// ============================================================

const Effects = {
    // Track active effects
    activeEffects: new Set(),
    randomEffectTimer: null,

    // ==================== GLITCH EFFECTS ====================

    subtleGlitch(duration = 3000) {
        const overlay = document.getElementById('glitch-overlay');
        overlay.classList.remove('hidden');
        this.activeEffects.add('subtleGlitch');

        setTimeout(() => {
            overlay.classList.add('hidden');
            this.activeEffects.delete('subtleGlitch');
        }, duration);
    },

    heavyGlitch(duration = 2000) {
        const overlay = document.getElementById('heavy-glitch');
        overlay.classList.remove('hidden');
        this.activeEffects.add('heavyGlitch');

        // Also show scanlines
        const scanlines = document.getElementById('glitch-overlay');
        scanlines.classList.remove('hidden');

        setTimeout(() => {
            overlay.classList.add('hidden');
            scanlines.classList.add('hidden');
            this.activeEffects.delete('heavyGlitch');
        }, duration);
    },

    // ==================== SCREEN EFFECTS ====================

    screenShake(duration = 600) {
        document.body.classList.add('shake');
        setTimeout(() => document.body.classList.remove('shake'), duration);
    },

    screenFlicker(duration = 800) {
        document.body.classList.add('flicker');
        setTimeout(() => document.body.classList.remove('flicker'), duration);
    },

    invertFlash(duration = 600) {
        document.body.classList.add('invert-flash');
        setTimeout(() => document.body.classList.remove('invert-flash'), duration);
    },

    staticNoise(duration = 4000) {
        document.body.classList.add('static-noise');
        setTimeout(() => document.body.classList.remove('static-noise'), duration);
    },

    // ==================== BLACK SCREEN ====================

    blackScreen(text, duration = 4500) {
        return new Promise((resolve) => {
            const screen = document.getElementById('black-screen');
            const textEl = document.getElementById('black-screen-text');

            textEl.textContent = text;
            screen.classList.remove('hidden');

            setTimeout(() => {
                screen.classList.add('hidden');
                resolve();
            }, duration);
        });
    },

    longBlackScreen(text, duration = 7000) {
        return this.blackScreen(text, duration);
    },

    // ==================== FAKE ERROR POPUPS ====================

    showFakeError(title, message, id = 'fake-error') {
        return new Promise((resolve) => {
            const errorEl = document.getElementById(id);
            const titleEl = errorEl.querySelector('[id^="error-title"]');
            const msgEl = errorEl.querySelector('[id^="error-message"]');

            titleEl.textContent = title;
            msgEl.textContent = message;
            errorEl.classList.remove('hidden');

            // Play error sound effect
            this.playSound('error');

            // Make OK/Cancel/X buttons work
            const closeError = () => {
                errorEl.classList.add('hidden');
                resolve();
            };

            const okBtn = errorEl.querySelector('[id^="error-ok"]');
            const cancelBtn = errorEl.querySelector('[id^="error-cancel"]');
            const closeBtn = errorEl.querySelector('[id^="error-close"]');

            if (okBtn) okBtn.onclick = closeError;
            if (cancelBtn) cancelBtn.onclick = closeError;
            if (closeBtn) closeBtn.onclick = closeError;
        });
    },

    showSecondError(title, message) {
        return this.showFakeError(title, message, 'fake-error-2');
    },

    // Stack multiple errors rapidly (horror effect)
    async errorStorm(count = 5) {
        const errors = [
            { title: "chatterbox.exe", msg: "Application not responding." },
            { title: "SYSTEM ERROR", msg: "Memory access violation at 0x00000000." },
            { title: "WARNING", msg: "Firewall has been disabled by an external process." },
            { title: "svchost.exe", msg: "Critical process failure. System may become unstable." },
            { title: "ALERT", msg: "Unknown process accessing camera device." },
            { title: "chatterbox.exe", msg: "Message encryption has been disabled." },
            { title: "SECURITY", msg: "Keylogger detected: keystroke_logger.dll" },
            { title: "CRITICAL", msg: "All outgoing messages are being intercepted." },
            { title: "cmd.exe", msg: "net user administrator /active:yes" },
            { title: "FATAL", msg: "Cannot terminate process. Access denied." },
        ];

        for (let i = 0; i < Math.min(count, errors.length); i++) {
            const err = errors[i];
            // Show error without waiting for close
            const errorEl = document.getElementById('fake-error');
            const titleEl = document.getElementById('error-title');
            const msgEl = document.getElementById('error-message');

            titleEl.textContent = err.title;
            msgEl.textContent = err.msg;
            errorEl.classList.remove('hidden');

            // Randomize position slightly
            errorEl.style.top = (45 + Math.random() * 15) + '%';
            errorEl.style.left = (45 + Math.random() * 15) + '%';

            this.playSound('error');
            this.screenShake(200);

            await this.wait(600);
        }

        // Reset position
        const errorEl = document.getElementById('fake-error');
        errorEl.style.top = '50%';
        errorEl.style.left = '50%';
    },

    // ==================== HACKER CONSOLE ====================

    async showHackerConsole(lines) {
        const console_ = document.getElementById('hacker-console');
        const body = document.getElementById('hacker-console-body');

        console_.classList.remove('hidden');
        body.innerHTML = '';

        for (const line of lines) {
            await this.wait(line.delay || 400);

            const lineEl = document.createElement('div');
            lineEl.className = 'console-line';
            if (line.class) lineEl.classList.add(line.class);
            lineEl.textContent = line.text;
            body.appendChild(lineEl);

            // Auto-scroll
            body.scrollTop = body.scrollHeight;

            // Type sound
            this.playSound('type');
        }

        // Keep visible for a moment then hide
        await this.wait(2000);
        console_.classList.add('hidden');
    },

    hideHackerConsole() {
        document.getElementById('hacker-console').classList.add('hidden');
    },

    // ==================== NOTIFICATION ====================
    // Group chat doesn't need notifications (single window)

    // ==================== MEMBER LIST EFFECTS ====================

    // Change a contact's status dot
    setContactStatus(contactId, status) {
        const dot = document.getElementById(`${contactId}-dot`);
        if (dot) {
            dot.className = 'member-status-dot ' + status;
        }
    },

    // Update mood text
    setContactMood(contactId, mood) {
        const moodEl = document.getElementById(`${contactId}-mood`);
        if (moodEl) moodEl.textContent = mood;
    },

    // Set contact offline in member list
    moveToOffline(contactId) {
        // Delegate to Game for member list management
        if (typeof Game !== 'undefined') {
            Game.setMemberOffline(contactId);
        }
    },

    // ==================== PHASE TRANSITIONS ====================

    setPhaseClass(phase) {
        document.body.className = document.body.className
            .replace(/phase-\w+/g, '')
            .trim();

        if (phase !== PHASES.NORMAL) {
            document.body.classList.add('phase-' + phase);
        }
    },

    // ==================== TYPING INDICATORS ====================
    // Group chat uses single typing indicators

    showTyping(senderName) {
        const el = document.getElementById('typing-indicator');
        const textEl = document.getElementById('typing-text');
        if (el) {
            if (textEl && senderName) {
                const name = senderName.charAt(0).toUpperCase() + senderName.slice(1);
                textEl.textContent = `${name} is typing...`;
            }
            el.classList.remove('hidden');
        }
    },

    hideTyping() {
        const el = document.getElementById('typing-indicator');
        if (el) el.classList.add('hidden');
    },

    showHackerTyping() {
        const el = document.getElementById('hacker-typing');
        if (el) el.classList.remove('hidden');
    },

    hideHackerTyping() {
        const el = document.getElementById('hacker-typing');
        if (el) el.classList.add('hidden');
    },

    // ==================== STATUS BAR ====================

    setStatusBar(text) {
        const el = document.getElementById('status-text');
        if (el) el.textContent = text;
    },

    // ==================== RANDOM EFFECT SYSTEM ====================

    startRandomEffects(phase) {
        this.stopRandomEffects();

        let effects = [];
        let minInterval = 15000;
        let maxInterval = 30000;

        switch (phase) {
            case PHASES.UNEASY:
                effects = [
                    () => this.subtleGlitch(1500),
                    () => this.screenFlicker(400),
                ];
                minInterval = 20000;
                maxInterval = 40000;
                break;

            case PHASES.CREEPY:
                effects = [
                    () => this.subtleGlitch(2000),
                    () => this.screenFlicker(600),
                    () => this.screenShake(400),
                    () => this.invertFlash(300),
                    () => this.showFakeError(
                        "chatterbox.exe",
                        "An unexpected error has occurred. Your session may be compromised."
                    ),
                    // Psychological effects
                    () => this.subliminalFlash('face', 80),
                    () => this.playSound('whisper'),
                    () => this.corruptCursor(2000),
                    () => this.glitchTaskbarTime(),
                ];
                minInterval = 10000;
                maxInterval = 22000;
                break;

            case PHASES.EVIL:
                effects = [
                    () => this.heavyGlitch(1500),
                    () => this.screenFlicker(400),
                    () => this.screenShake(500),
                    () => this.invertFlash(400),
                    () => this.staticNoise(3000),
                    () => this.errorStorm(3),
                    () => {
                        this.screenShake(300);
                        this.subtleGlitch(2000);
                    },
                    // Scary ambient effects
                    () => this.subliminalFlash('glitchface', 100),
                    () => this.subliminalFlash('watching', 150),
                    () => this.playSound('heartbeat'),
                    () => this.playSound('whisper'),
                    () => {
                        this.showWebcamIndicator(3000);
                        this.playSound('whisper');
                    },
                    () => this.corruptCursor(3000),
                    () => this.glitchTaskbarTime(),
                    () => this.startEyeWatcher(),
                ];
                minInterval = 6000;
                maxInterval = 14000;
                break;
        }

        if (effects.length === 0) return;

        const scheduleNext = () => {
            const delay = minInterval + Math.random() * (maxInterval - minInterval);
            this.randomEffectTimer = setTimeout(() => {
                const effect = effects[Math.floor(Math.random() * effects.length)];
                effect();
                scheduleNext();
            }, delay);
        };

        scheduleNext();
    },

    stopRandomEffects() {
        if (this.randomEffectTimer) {
            clearTimeout(this.randomEffectTimer);
            this.randomEffectTimer = null;
        }
    },

    // ==================== SOUND EFFECTS ====================

    playSound(type) {
        // Respect global volume and mute
        if (typeof globalMuted !== 'undefined' && globalMuted) return;

        try {
            const ctx = new (window.AudioContext || window.webkitAudioContext)();
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();

            // Volume multiplier from global setting (0-1)
            const volMult = (typeof globalVolume !== 'undefined' ? globalVolume / 100 : 0.8);

            osc.connect(gain);
            gain.connect(ctx.destination);

            // Helper: set gain with volume multiplier
            const setGain = (val) => { gain.gain.value = val * volMult; };

            switch (type) {
                case 'message':
                    // Classic MSN "ding" - two quick tones
                    osc.frequency.value = 800;
                    setGain(0.08);
                    osc.start();
                    osc.frequency.setValueAtTime(1000, ctx.currentTime + 0.1);
                    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.3);
                    osc.stop(ctx.currentTime + 0.3);
                    break;

                case 'error':
                    // Windows XP error sound - low harsh tone
                    osc.type = 'square';
                    osc.frequency.value = 300;
                    setGain(0.06);
                    osc.start();
                    osc.frequency.setValueAtTime(200, ctx.currentTime + 0.15);
                    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.3);
                    osc.stop(ctx.currentTime + 0.3);
                    break;

                case 'type':
                    // Keyboard click
                    osc.type = 'square';
                    osc.frequency.value = 1200;
                    setGain(0.02);
                    osc.start();
                    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.05);
                    osc.stop(ctx.currentTime + 0.05);
                    break;

                case 'send':
                    // Send whoosh
                    osc.type = 'sine';
                    osc.frequency.value = 400;
                    setGain(0.05);
                    osc.start();
                    osc.frequency.exponentialRampToValueAtTime(800, ctx.currentTime + 0.15);
                    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.2);
                    osc.stop(ctx.currentTime + 0.2);
                    break;

                case 'horror':
                    // Low rumbling dread sound
                    osc.type = 'sawtooth';
                    osc.frequency.value = 60;
                    setGain(0.04);
                    osc.start();
                    osc.frequency.linearRampToValueAtTime(40, ctx.currentTime + 2);
                    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 2);
                    osc.stop(ctx.currentTime + 2);
                    break;

                case 'glitch':
                    // Digital glitch noise
                    osc.type = 'sawtooth';
                    osc.frequency.value = 100 + Math.random() * 2000;
                    setGain(0.03);
                    osc.start();
                    for (let i = 0; i < 5; i++) {
                        osc.frequency.setValueAtTime(
                            100 + Math.random() * 3000,
                            ctx.currentTime + i * 0.05
                        );
                    }
                    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.25);
                    osc.stop(ctx.currentTime + 0.25);
                    break;

                case 'blocked':
                    // Sad disconnection tone
                    osc.type = 'sine';
                    osc.frequency.value = 600;
                    setGain(0.06);
                    osc.start();
                    osc.frequency.setValueAtTime(400, ctx.currentTime + 0.2);
                    osc.frequency.setValueAtTime(300, ctx.currentTime + 0.4);
                    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.8);
                    osc.stop(ctx.currentTime + 0.8);
                    break;

                case 'nudge':
                    // MSN nudge vibration sound
                    osc.type = 'square';
                    osc.frequency.value = 150;
                    setGain(0.05);
                    osc.start();
                    for (let i = 0; i < 8; i++) {
                        osc.frequency.setValueAtTime(150 + (i % 2) * 100, ctx.currentTime + i * 0.06);
                    }
                    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.5);
                    osc.stop(ctx.currentTime + 0.5);
                    break;
            }
        } catch (e) {
            // Audio not supported, fail silently
        }
    },

    // ==================== UTILITY ====================

    wait(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    },

    // Run a sequence of named effects
    async runEffects(effectNames) {
        for (const name of effectNames) {
            switch (name) {
                case 'subtleGlitch': this.subtleGlitch(); break;
                case 'heavyGlitch': this.heavyGlitch(); break;
                case 'screenShake': this.screenShake(); break;
                case 'screenFlicker': this.screenFlicker(); break;
                case 'flicker': this.screenFlicker(); break;
                case 'invertFlash': this.invertFlash(); break;
                case 'staticNoise': this.staticNoise(); break;
                case 'longBlackScreen':
                    // Handled separately
                    break;
                // Jumpscare types
                case 'jumpscare_face': await this.jumpscare('face', 500); break;
                case 'jumpscare_webcam': await this.jumpscare('webcam', 700); break;
                case 'jumpscare_hallway': await this.jumpscare('hallway', 600); break;
                case 'jumpscare_glitchface': await this.jumpscare('glitchface', 500); break;
                case 'jumpscare_watching': await this.jumpscare('watching', 700); break;
                case 'jumpscare_static': await this.jumpscare('static', 400); break;
                case 'jumpscare_closet': await this.jumpscare('closet', 600); break;
                case 'slowscare_webcam': await this.slowScare('webcam', 2500); break;
                case 'slowscare_watching': await this.slowScare('watching', 3000); break;
                case 'slowscare_closet': await this.slowScare('closet', 2500); break;
                // Psychological effects
                case 'anxiety': this.startAnxiety(); break;
                case 'anxiety_intense': this.startAnxiety(true); break;
                case 'heartbeat': this.startHeartbeat(); break;
                case 'webcam_indicator': this.showWebcamIndicator(); break;
                case 'redshift': this.startRedshift(); break;
                case 'cursor_corrupt': this.corruptCursor(); break;
                case 'subliminal_face': await this.subliminalFlash('face', 100); break;
                case 'subliminal_watching': await this.subliminalFlash('watching', 120); break;
                case 'eye_watcher': this.startEyeWatcher(); break;
                case 'whisper': this.playSound('whisper'); break;
                case 'dread': this.playSound('dread'); break;
            }
            await this.wait(200); // small gap between effects
        }
    },

    // ==================== TITLE BAR MANIPULATION ====================

    glitchTitle(duration = 5000) {
        const titleEl = document.querySelector('.title-text');
        const original = titleEl.textContent;
        const glitchChars = '█▓▒░╗╔╝╚╣╠╩╦╬│─┌┐└┘├┤┬┴┼';

        const interval = setInterval(() => {
            let glitched = '';
            for (let i = 0; i < original.length; i++) {
                if (Math.random() < 0.3) {
                    glitched += glitchChars[Math.floor(Math.random() * glitchChars.length)];
                } else {
                    glitched += original[i];
                }
            }
            titleEl.textContent = glitched;
        }, 100);

        setTimeout(() => {
            clearInterval(interval);
            titleEl.textContent = original;
        }, duration);
    },

    // Corrupt the title permanently
    corruptTitle(newTitle) {
        const titleEl = document.querySelector('.title-text');
        titleEl.textContent = newTitle;
    },

    // ==================== TASKBAR EFFECTS ====================

    addTaskbarItem(text) {
        const items = document.querySelector('.taskbar-items');
        const item = document.createElement('div');
        item.className = 'taskbar-item';
        item.textContent = text;
        items.appendChild(item);

        // Remove after a delay
        setTimeout(() => item.remove(), 8000);
    },

    glitchTaskbarTime() {
        const timeEl = document.getElementById('tray-time');
        const glitchTimes = ['66:66 PM', 'ERR:OR', '00:00 AM', '??:?? ??', '13:13 AM', 'H3:LP'];
        timeEl.textContent = glitchTimes[Math.floor(Math.random() * glitchTimes.length)];
    },

    // ==================== JUMPSCARE SYSTEM ====================

    /**
     * Canvas-rendered jumpscare with sound.
     * Types: 'face', 'webcam', 'hallway', 'glitchface', 'watching', 'static', 'text'
     */
    jumpscare(type = 'face', duration = 600) {
        return new Promise((resolve) => {
            const overlay = document.getElementById('jumpscare-overlay');
            const canvas = document.getElementById('jumpscare-canvas');
            const textEl = document.getElementById('jumpscare-text');
            const ctx = canvas.getContext('2d');

            // Size canvas to window
            canvas.width = window.innerWidth;
            canvas.height = window.innerHeight;
            textEl.textContent = '';

            // Draw the scare
            switch (type) {
                case 'face':
                    this._drawDistortedFace(ctx, canvas.width, canvas.height);
                    break;
                case 'webcam':
                    this._drawWebcamScare(ctx, canvas.width, canvas.height);
                    textEl.textContent = 'I CAN SEE YOU';
                    break;
                case 'hallway':
                    this._drawHallway(ctx, canvas.width, canvas.height);
                    break;
                case 'glitchface':
                    this._drawGlitchFace(ctx, canvas.width, canvas.height);
                    break;
                case 'watching':
                    this._drawWatcherOutside(ctx, canvas.width, canvas.height);
                    textEl.textContent = 'LOOK OUTSIDE';
                    break;
                case 'static':
                    this._drawStaticBurst(ctx, canvas.width, canvas.height);
                    break;
                case 'text':
                    ctx.fillStyle = '#000';
                    ctx.fillRect(0, 0, canvas.width, canvas.height);
                    break;
                case 'closet':
                    this._drawCloset(ctx, canvas.width, canvas.height);
                    break;
            }

            // Show it
            overlay.classList.remove('hidden');
            this.playSound('jumpscare');
            this.screenShake(duration);

            // Rapid flicker effect for extra terror
            let flickerCount = 0;
            const flickerInterval = setInterval(() => {
                overlay.style.opacity = Math.random() > 0.3 ? '1' : '0.6';
                flickerCount++;
                if (flickerCount > duration / 50) clearInterval(flickerInterval);
            }, 50);

            setTimeout(() => {
                clearInterval(flickerInterval);
                overlay.style.opacity = '1';
                overlay.classList.add('hidden');
                textEl.textContent = '';
                resolve();
            }, duration);
        });
    },

    // Slow creepy flash — stays longer, fades in
    async slowScare(type = 'face', duration = 2500) {
        const overlay = document.getElementById('jumpscare-overlay');
        const canvas = document.getElementById('jumpscare-canvas');
        const textEl = document.getElementById('jumpscare-text');
        const ctx = canvas.getContext('2d');

        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
        textEl.textContent = '';

        switch (type) {
            case 'webcam':
                this._drawWebcamScare(ctx, canvas.width, canvas.height);
                textEl.textContent = 'I CAN SEE YOU';
                break;
            case 'watching':
                this._drawWatcherOutside(ctx, canvas.width, canvas.height);
                textEl.textContent = '';
                break;
            case 'closet':
                this._drawCloset(ctx, canvas.width, canvas.height);
                break;
            default:
                this._drawDistortedFace(ctx, canvas.width, canvas.height);
        }

        overlay.style.opacity = '0';
        overlay.classList.remove('hidden');
        this.playSound('dread');

        // Slow fade in
        let op = 0;
        const fadeIn = setInterval(() => {
            op += 0.04;
            overlay.style.opacity = String(Math.min(op, 1));
            if (op >= 1) clearInterval(fadeIn);
        }, 50);

        await this.wait(duration);
        overlay.classList.add('hidden');
        overlay.style.opacity = '1';
        textEl.textContent = '';
    },

    // ==================== CANVAS DRAWING: SCARY IMAGES ====================

    _drawDistortedFace(ctx, w, h) {
        // Black background
        ctx.fillStyle = '#000';
        ctx.fillRect(0, 0, w, h);

        // Draw a disturbing face shape
        const cx = w / 2, cy = h / 2;

        // Pale skin oval
        ctx.fillStyle = '#d4c5a9';
        ctx.beginPath();
        ctx.ellipse(cx, cy - 20, 120, 160, 0, 0, Math.PI * 2);
        ctx.fill();

        // Dark eye sockets — large, hollow
        ctx.fillStyle = '#000';
        ctx.beginPath();
        ctx.ellipse(cx - 45, cy - 50, 28, 20, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.ellipse(cx + 45, cy - 50, 28, 20, 0, 0, Math.PI * 2);
        ctx.fill();

        // Tiny red pupils
        ctx.fillStyle = '#ff0000';
        ctx.beginPath();
        ctx.arc(cx - 45, cy - 50, 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(cx + 45, cy - 50, 6, 0, Math.PI * 2);
        ctx.fill();

        // Wide grin — too wide
        ctx.strokeStyle = '#000';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(cx, cy + 30, 70, 0.1 * Math.PI, 0.9 * Math.PI);
        ctx.stroke();

        // Teeth
        ctx.fillStyle = '#e8e0cc';
        for (let i = -60; i < 60; i += 12) {
            ctx.fillRect(cx + i, cy + 50, 8, 14);
            ctx.strokeRect(cx + i, cy + 50, 8, 14);
        }

        // Cracked skin lines
        ctx.strokeStyle = '#3a2820';
        ctx.lineWidth = 1;
        for (let i = 0; i < 8; i++) {
            ctx.beginPath();
            const sx = cx + (Math.random() - 0.5) * 200;
            const sy = cy + (Math.random() - 0.5) * 300;
            ctx.moveTo(sx, sy);
            ctx.lineTo(sx + (Math.random() - 0.5) * 80, sy + (Math.random() - 0.5) * 80);
            ctx.stroke();
        }

        // Static noise overlay
        this._addNoise(ctx, w, h, 0.03);

        // Red vignette
        const gradient = ctx.createRadialGradient(cx, cy, h * 0.2, cx, cy, h * 0.7);
        gradient.addColorStop(0, 'transparent');
        gradient.addColorStop(1, 'rgba(80, 0, 0, 0.7)');
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, w, h);
    },

    _drawGlitchFace(ctx, w, h) {
        // Same face but glitched — horizontal slices displaced
        this._drawDistortedFace(ctx, w, h);

        // Grab image data and shift random horizontal strips
        const imgData = ctx.getImageData(0, 0, w, h);
        const data = imgData.data;
        for (let i = 0; i < 20; i++) {
            const y = Math.floor(Math.random() * h);
            const stripH = 3 + Math.floor(Math.random() * 15);
            const shift = Math.floor((Math.random() - 0.5) * 80) * 4;
            for (let row = y; row < Math.min(y + stripH, h); row++) {
                for (let x = 0; x < w; x++) {
                    const srcIdx = (row * w + x) * 4;
                    const dstIdx = srcIdx + shift;
                    if (dstIdx >= 0 && dstIdx < data.length - 3) {
                        data[srcIdx] = data[dstIdx];
                        data[srcIdx + 1] = data[dstIdx + 1];
                        // Keep red channel strong
                    }
                }
            }
        }
        ctx.putImageData(imgData, 0, 0);

        // Red horizontal lines
        ctx.fillStyle = 'rgba(255,0,0,0.15)';
        for (let i = 0; i < 15; i++) {
            const y = Math.random() * h;
            ctx.fillRect(0, y, w, 2 + Math.random() * 4);
        }
    },

    _drawWebcamScare(ctx, w, h) {
        // Black screen with a "webcam feed" frame showing darkness + eyes
        ctx.fillStyle = '#000';
        ctx.fillRect(0, 0, w, h);

        // Webcam frame border
        const fx = w * 0.2, fy = h * 0.15, fw = w * 0.6, fh = h * 0.7;
        ctx.strokeStyle = '#333';
        ctx.lineWidth = 3;
        ctx.strokeRect(fx, fy, fw, fh);

        // Dark greenish "night vision" interior
        ctx.fillStyle = '#0a120a';
        ctx.fillRect(fx + 2, fy + 2, fw - 4, fh - 4);

        // Noise in the webcam feed
        for (let i = 0; i < 3000; i++) {
            const x = fx + Math.random() * fw;
            const y = fy + Math.random() * fh;
            const brightness = Math.random() * 30;
            ctx.fillStyle = `rgba(${brightness}, ${brightness + 10}, ${brightness}, 0.5)`;
            ctx.fillRect(x, y, 2, 2);
        }

        // Dark silhouette of a person sitting — just shoulders and head outline
        const sx = fx + fw / 2, sy = fy + fh * 0.45;
        ctx.fillStyle = '#050a05';
        // Head
        ctx.beginPath();
        ctx.ellipse(sx, sy - 30, 40, 50, 0, 0, Math.PI * 2);
        ctx.fill();
        // Shoulders
        ctx.beginPath();
        ctx.ellipse(sx, sy + 50, 100, 40, 0, 0, Math.PI);
        ctx.fill();

        // Reflective eyes — tiny green dots
        ctx.fillStyle = '#00ff44';
        ctx.shadowColor = '#00ff44';
        ctx.shadowBlur = 8;
        ctx.beginPath();
        ctx.arc(sx - 16, sy - 35, 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(sx + 16, sy - 35, 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;

        // "REC" indicator
        ctx.fillStyle = '#ff0000';
        ctx.font = 'bold 14px Courier New';
        ctx.fillText('● REC', fx + 12, fy + 22);

        // Timestamp
        ctx.fillStyle = '#888';
        ctx.font = '12px Courier New';
        const now = new Date();
        ctx.fillText(
            `${now.getHours()}:${String(now.getMinutes()).padStart(2, '0')}:${String(now.getSeconds()).padStart(2, '0')}`,
            fx + fw - 80, fy + 22
        );

        // "CAM 01" label
        ctx.fillStyle = '#666';
        ctx.font = '11px Courier New';
        ctx.fillText('CAM 01 — MICHAEL_PC', fx + 12, fy + fh - 10);
    },

    _drawHallway(ctx, w, h) {
        // Dark hallway perspective with a door ajar at the end
        ctx.fillStyle = '#080808';
        ctx.fillRect(0, 0, w, h);

        // Floor
        ctx.fillStyle = '#1a1510';
        ctx.beginPath();
        ctx.moveTo(0, h);
        ctx.lineTo(w, h);
        ctx.lineTo(w * 0.65, h * 0.5);
        ctx.lineTo(w * 0.35, h * 0.5);
        ctx.closePath();
        ctx.fill();

        // Walls
        ctx.fillStyle = '#12100e';
        // Left wall
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(w * 0.35, h * 0.5);
        ctx.lineTo(0, h);
        ctx.closePath();
        ctx.fill();
        // Right wall
        ctx.beginPath();
        ctx.moveTo(w, 0);
        ctx.lineTo(w * 0.65, h * 0.5);
        ctx.lineTo(w, h);
        ctx.closePath();
        ctx.fill();

        // Ceiling
        ctx.fillStyle = '#0e0c0a';
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(w, 0);
        ctx.lineTo(w * 0.65, h * 0.5);
        ctx.lineTo(w * 0.35, h * 0.5);
        ctx.closePath();
        ctx.fill();

        // Door at end — slightly ajar, light coming through
        const dx = w * 0.43, dw = w * 0.14, dy = h * 0.25, dh = h * 0.35;
        // Door frame
        ctx.fillStyle = '#1a1612';
        ctx.fillRect(dx, dy, dw, dh);
        // Crack of light from behind the door
        ctx.fillStyle = 'rgba(200, 180, 120, 0.15)';
        ctx.fillRect(dx + dw - 4, dy, 4, dh);

        // Shadow figure in the doorway — barely visible
        ctx.fillStyle = 'rgba(0, 0, 0, 0.8)';
        ctx.beginPath();
        ctx.ellipse(dx + dw / 2 - 5, dy + dh * 0.3, 10, 16, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillRect(dx + dw / 2 - 12, dy + dh * 0.45, 14, 30);

        // Faint eye reflections
        ctx.fillStyle = 'rgba(255, 200, 150, 0.3)';
        ctx.beginPath();
        ctx.arc(dx + dw / 2 - 9, dy + dh * 0.28, 2, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(dx + dw / 2 - 1, dy + dh * 0.28, 2, 0, Math.PI * 2);
        ctx.fill();

        this._addNoise(ctx, w, h, 0.02);
    },

    _drawCloset(ctx, w, h) {
        // Dark room with closet door slightly open, cat eyes glowing inside
        ctx.fillStyle = '#060606';
        ctx.fillRect(0, 0, w, h);

        // Room ambient — very dark blue/gray
        ctx.fillStyle = '#0a0a12';
        ctx.fillRect(w * 0.1, h * 0.1, w * 0.8, h * 0.8);

        // Closet door — dark wood color, slightly ajar
        const cx = w * 0.35, cy = h * 0.15, cw = w * 0.3, ch = h * 0.7;
        ctx.fillStyle = '#1a1510';
        ctx.fillRect(cx, cy, cw, ch);
        // Door edge (the gap)
        ctx.fillStyle = '#000';
        ctx.fillRect(cx + cw - 15, cy, 15, ch);
        // Darkness inside the gap
        ctx.fillStyle = '#020202';
        ctx.fillRect(cx + cw - 12, cy + 5, 9, ch - 10);

        // Small glowing eyes peering out from the gap (cat or... something else)
        ctx.fillStyle = '#ffcc00';
        ctx.shadowColor = '#ffcc00';
        ctx.shadowBlur = 6;
        ctx.beginPath();
        ctx.arc(cx + cw - 8, cy + ch * 0.6, 3, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(cx + cw - 8, cy + ch * 0.6 + 10, 3, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;

        // Second pair of eyes — higher up. NOT the cat.
        ctx.fillStyle = 'rgba(255, 50, 50, 0.4)';
        ctx.beginPath();
        ctx.arc(cx + cw - 7, cy + ch * 0.25, 2.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(cx + cw - 7, cy + ch * 0.25 + 8, 2.5, 0, Math.PI * 2);
        ctx.fill();

        // Door handle
        ctx.fillStyle = '#2a2520';
        ctx.beginPath();
        ctx.arc(cx + cw - 25, cy + ch * 0.5, 5, 0, Math.PI * 2);
        ctx.fill();

        this._addNoise(ctx, w, h, 0.015);
    },

    _drawWatcherOutside(ctx, w, h) {
        // View from outside a house at night — lit window with a figure visible
        ctx.fillStyle = '#030308';
        ctx.fillRect(0, 0, w, h);

        // Stars
        ctx.fillStyle = '#ffffff';
        for (let i = 0; i < 30; i++) {
            ctx.globalAlpha = 0.3 + Math.random() * 0.5;
            ctx.fillRect(Math.random() * w, Math.random() * h * 0.4, 1, 1);
        }
        ctx.globalAlpha = 1;

        // House silhouette
        ctx.fillStyle = '#0a0a0a';
        ctx.fillRect(w * 0.15, h * 0.3, w * 0.7, h * 0.7);
        // Roof
        ctx.beginPath();
        ctx.moveTo(w * 0.1, h * 0.3);
        ctx.lineTo(w * 0.5, h * 0.1);
        ctx.lineTo(w * 0.9, h * 0.3);
        ctx.closePath();
        ctx.fill();

        // Lit window — warm light
        const wx = w * 0.38, wy = h * 0.4, ww = w * 0.24, wh = h * 0.25;
        ctx.fillStyle = '#f5e6a0';
        ctx.globalAlpha = 0.4;
        ctx.fillRect(wx, wy, ww, wh);
        ctx.globalAlpha = 1;

        // Window frame
        ctx.strokeStyle = '#333';
        ctx.lineWidth = 3;
        ctx.strokeRect(wx, wy, ww, wh);
        // Cross panes
        ctx.beginPath();
        ctx.moveTo(wx + ww / 2, wy);
        ctx.lineTo(wx + ww / 2, wy + wh);
        ctx.moveTo(wx, wy + wh / 2);
        ctx.lineTo(wx + ww, wy + wh / 2);
        ctx.stroke();

        // Silhouette of person sitting at computer inside the window
        ctx.fillStyle = '#1a1508';
        // Head
        ctx.beginPath();
        ctx.ellipse(wx + ww * 0.5, wy + wh * 0.35, 10, 12, 0, 0, Math.PI * 2);
        ctx.fill();
        // Body
        ctx.fillRect(wx + ww * 0.5 - 12, wy + wh * 0.47, 24, 25);

        // Ground / grass
        ctx.fillStyle = '#0a0f05';
        ctx.fillRect(0, h * 0.85, w, h * 0.15);

        this._addNoise(ctx, w, h, 0.015);

        // Red text at bottom
        ctx.fillStyle = '#ff0000';
        ctx.font = 'bold 14px Courier New';
        ctx.globalAlpha = 0.6;
        ctx.fillText('PHOTO_0001.jpg — taken 11:47 PM', w * 0.28, h * 0.95);
        ctx.globalAlpha = 1;
    },

    _drawStaticBurst(ctx, w, h) {
        // Pure TV static
        const imgData = ctx.createImageData(w, h);
        const data = imgData.data;
        for (let i = 0; i < data.length; i += 4) {
            const v = Math.random() * 255;
            data[i] = v;
            data[i + 1] = v;
            data[i + 2] = v;
            data[i + 3] = 255;
        }
        ctx.putImageData(imgData, 0, 0);

        // Red tint
        ctx.fillStyle = 'rgba(80, 0, 0, 0.3)';
        ctx.fillRect(0, 0, w, h);
    },

    _addNoise(ctx, w, h, intensity = 0.03) {
        const imgData = ctx.getImageData(0, 0, w, h);
        const data = imgData.data;
        for (let i = 0; i < data.length; i += 4) {
            if (Math.random() < intensity) {
                const noise = Math.random() * 60;
                data[i] = Math.min(255, data[i] + noise);
                data[i + 1] = Math.min(255, data[i + 1] + noise);
                data[i + 2] = Math.min(255, data[i + 2] + noise);
            }
        }
        ctx.putImageData(imgData, 0, 0);
    },

    // ==================== PSYCHOLOGICAL HORROR EFFECTS ====================

    // Anxiety vignette — darkens edges, pulses slowly
    startAnxiety(intense = false) {
        const overlay = document.getElementById('anxiety-overlay');
        overlay.classList.remove('hidden', 'intense');
        if (intense) overlay.classList.add('intense');
    },

    stopAnxiety() {
        const overlay = document.getElementById('anxiety-overlay');
        overlay.classList.add('hidden');
    },

    // Heartbeat — makes the whole screen subtly pulse
    startHeartbeat() {
        document.body.classList.add('heartbeat');
    },

    stopHeartbeat() {
        document.body.classList.remove('heartbeat');
    },

    // Webcam indicator — shows "Camera Active" in corner
    showWebcamIndicator(duration = 5000) {
        const el = document.getElementById('webcam-indicator');
        el.classList.remove('hidden');
        this.playSound('error');
        if (duration > 0) {
            setTimeout(() => el.classList.add('hidden'), duration);
        }
    },

    hideWebcamIndicator() {
        document.getElementById('webcam-indicator').classList.add('hidden');
    },

    // Cursor disappears briefly — disorienting
    corruptCursor(duration = 3000) {
        document.body.classList.add('cursor-corrupt');
        setTimeout(() => document.body.classList.remove('cursor-corrupt'), duration);
    },

    // Red shift — screen gets subtly redder
    startRedshift() {
        document.body.classList.add('redshift');
    },

    stopRedshift() {
        document.body.classList.remove('redshift');
    },

    // Delete a chat message after it appears (hacker deleting evidence)
    deleteLastMessage(delay = 2000) {
        setTimeout(() => {
            const msgs = document.querySelectorAll('.chat-msg');
            const lastMsg = msgs[msgs.length - 1];
            if (lastMsg) {
                lastMsg.classList.add('msg-deleting');
                setTimeout(() => lastMsg.remove(), 800);
            }
        }, delay);
    },

    // Flash a subliminal image — barely visible, deeply unsettling
    async subliminalFlash(type = 'face', duration = 120) {
        const overlay = document.getElementById('jumpscare-overlay');
        const canvas = document.getElementById('jumpscare-canvas');
        const textEl = document.getElementById('jumpscare-text');
        const ctx = canvas.getContext('2d');

        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
        textEl.textContent = '';

        switch (type) {
            case 'face': this._drawDistortedFace(ctx, canvas.width, canvas.height); break;
            case 'glitchface': this._drawGlitchFace(ctx, canvas.width, canvas.height); break;
            case 'watching': this._drawWatcherOutside(ctx, canvas.width, canvas.height); break;
        }

        overlay.style.opacity = '0.4';
        overlay.classList.remove('hidden');
        await this.wait(duration);
        overlay.classList.add('hidden');
        overlay.style.opacity = '1';
    },

    // Slow mouse follower — subtle eye/shape that faintly tracks cursor position
    startEyeWatcher() {
        if (this._eyeWatcher) return;

        const eye = document.createElement('canvas');
        eye.width = 60;
        eye.height = 60;
        eye.className = 'eye-watcher';
        document.body.appendChild(eye);

        const ctx = eye.getContext('2d');
        // Draw a simple eye
        ctx.fillStyle = '#111';
        ctx.fillRect(0, 0, 60, 60);
        ctx.fillStyle = '#fff';
        ctx.beginPath();
        ctx.ellipse(30, 30, 22, 14, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#330000';
        ctx.beginPath();
        ctx.arc(30, 30, 10, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#000';
        ctx.beginPath();
        ctx.arc(30, 30, 5, 0, Math.PI * 2);
        ctx.fill();
        // Red reflection
        ctx.fillStyle = '#ff3333';
        ctx.beginPath();
        ctx.arc(33, 27, 2, 0, Math.PI * 2);
        ctx.fill();

        this._eyeWatcher = eye;
        this._eyeWatcherHandler = (e) => {
            // Slowly follow mouse with delay
            const targetX = e.clientX - 30;
            const targetY = e.clientY - 30;
            eye.style.left = (targetX + Math.sin(Date.now() / 1000) * 40) + 'px';
            eye.style.top = (targetY + Math.cos(Date.now() / 800) * 30) + 'px';
        };
        document.addEventListener('mousemove', this._eyeWatcherHandler);

        // Auto-remove after 10 seconds
        setTimeout(() => this.stopEyeWatcher(), 10000);
    },

    stopEyeWatcher() {
        if (this._eyeWatcher) {
            this._eyeWatcher.remove();
            this._eyeWatcher = null;
        }
        if (this._eyeWatcherHandler) {
            document.removeEventListener('mousemove', this._eyeWatcherHandler);
            this._eyeWatcherHandler = null;
        }
    },

    // ==================== HORROR SOUND EFFECTS ====================
    // Extended sounds for jumpscare system

    _playHorrorSound(type) {
        if (typeof globalMuted !== 'undefined' && globalMuted) return;
        try {
            const ctx = new (window.AudioContext || window.webkitAudioContext)();
            const volMult = (typeof globalVolume !== 'undefined' ? globalVolume / 100 : 0.8);

            switch (type) {
                case 'jumpscare': {
                    // Harsh stinger — dissonant blast
                    const osc1 = ctx.createOscillator();
                    const osc2 = ctx.createOscillator();
                    const gain = ctx.createGain();
                    osc1.connect(gain);
                    osc2.connect(gain);
                    gain.connect(ctx.destination);
                    osc1.type = 'sawtooth';
                    osc1.frequency.value = 180;
                    osc2.type = 'square';
                    osc2.frequency.value = 247;
                    gain.gain.value = 0.12 * volMult;
                    osc1.start();
                    osc2.start();
                    osc1.frequency.linearRampToValueAtTime(80, ctx.currentTime + 0.5);
                    osc2.frequency.linearRampToValueAtTime(120, ctx.currentTime + 0.5);
                    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.6);
                    osc1.stop(ctx.currentTime + 0.6);
                    osc2.stop(ctx.currentTime + 0.6);
                    break;
                }
                case 'dread': {
                    // Low creeping drone
                    const osc = ctx.createOscillator();
                    const gain = ctx.createGain();
                    osc.connect(gain);
                    gain.connect(ctx.destination);
                    osc.type = 'sawtooth';
                    osc.frequency.value = 45;
                    gain.gain.value = 0.06 * volMult;
                    osc.start();
                    osc.frequency.linearRampToValueAtTime(30, ctx.currentTime + 3);
                    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 3);
                    osc.stop(ctx.currentTime + 3);
                    break;
                }
                case 'heartbeat': {
                    // Thump-thump
                    const osc = ctx.createOscillator();
                    const gain = ctx.createGain();
                    osc.connect(gain);
                    gain.connect(ctx.destination);
                    osc.type = 'sine';
                    osc.frequency.value = 50;
                    gain.gain.value = 0;
                    osc.start();
                    // First beat
                    gain.gain.setValueAtTime(0.08 * volMult, ctx.currentTime);
                    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.15);
                    // Second beat
                    gain.gain.setValueAtTime(0.06 * volMult, ctx.currentTime + 0.25);
                    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.4);
                    osc.stop(ctx.currentTime + 0.5);
                    break;
                }
                case 'whisper': {
                    // Breathy noise
                    const bufferSize = ctx.sampleRate * 2;
                    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
                    const data = buffer.getChannelData(0);
                    for (let i = 0; i < bufferSize; i++) {
                        data[i] = (Math.random() * 2 - 1) * 0.03;
                    }
                    const source = ctx.createBufferSource();
                    const gain = ctx.createGain();
                    const filter = ctx.createBiquadFilter();
                    source.buffer = buffer;
                    filter.type = 'bandpass';
                    filter.frequency.value = 800;
                    filter.Q.value = 2;
                    source.connect(filter);
                    filter.connect(gain);
                    gain.connect(ctx.destination);
                    gain.gain.value = 0.04 * volMult;
                    source.start();
                    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 2);
                    source.stop(ctx.currentTime + 2);
                    break;
                }
            }
        } catch (e) { }
    },

    // Override playSound to include new types
    _originalPlaySound: null,
};

// Extend playSound to handle new horror types
(function() {
    const origPlaySound = Effects.playSound.bind(Effects);
    Effects.playSound = function(type) {
        if (['jumpscare', 'dread', 'heartbeat', 'whisper'].includes(type)) {
            this._playHorrorSound(type);
        } else {
            origPlaySound(type);
        }
    };
})();
