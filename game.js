// ============================================================
// GAME ENGINE - Node-based story engine for group chat
// Processes storyNodes from story.js, handles branching,
// choices, flags, transitions, effects, and UI
// ============================================================

const Game = {
    currentNode: null,
    isBooted: false,
    timeInterval: null,
    gameTime: { hours: 8, minutes: 30 },
    processing: false,
    gameEnded: false,
    currentPhase: PHASES.NORMAL,
    hackerTauntTimer: null,

    // ==================== INITIALIZATION ====================

    init() {
        this.startClock();
        this.startBootSequence();
    },

    startClock() {
        this.updateClock();
        this.timeInterval = setInterval(() => {
            this.gameTime.minutes += 1;
            if (this.gameTime.minutes >= 60) {
                this.gameTime.minutes = 0;
                this.gameTime.hours += 1;
                if (this.gameTime.hours > 12) this.gameTime.hours = 1;
            }
            this.updateClock();
        }, 10000); // 1 game minute = 10 real seconds
    },

    updateClock() {
        const el = document.getElementById('tray-time');
        const h = this.gameTime.hours;
        const m = this.gameTime.minutes.toString().padStart(2, '0');
        el.textContent = `${h}:${m} PM`;
    },

    // ==================== BOOT SEQUENCE ====================

    async startBootSequence() {
        const bootFill = document.getElementById('boot-fill');
        const bootStatus = document.getElementById('boot-status');

        const steps = [
            { width: 10, text: 'Loading your personal settings...', delay: 800 },
            { width: 25, text: 'Applying your personal settings...', delay: 600 },
            { width: 45, text: 'Loading network connections...', delay: 700 },
            { width: 60, text: 'Preparing your desktop...', delay: 500 },
            { width: 80, text: 'Starting Windows...', delay: 600 },
            { width: 100, text: '', delay: 400 },
        ];

        for (const step of steps) {
            bootFill.style.width = step.width + '%';
            bootStatus.textContent = step.text;
            await this.wait(step.delay);
        }

        await this.wait(600);

        // Hide boot screen → show XP desktop
        document.getElementById('boot-screen').classList.add('hidden');
        document.getElementById('xp-desktop').classList.remove('hidden');

        // Player is now on the desktop — they can explore freely
        // The story starts when they open ChatterBox Messenger
        this.isBooted = true;
    },

    // Called when player clicks Sign In on ChatterBox
    async startSignIn() {
        const statusEl = document.getElementById('signin-status');
        const signInBtn = document.getElementById('signin-btn');
        signInBtn.disabled = true;
        statusEl.textContent = 'Signing in...';
        await this.wait(1200);
        statusEl.textContent = 'Welcome back, Michael!';
        await this.wait(800);

        // Hide sign-in, show messenger
        document.getElementById('signin-window').classList.add('hidden');
        Desktop.closeApp('chatterbox'); // Remove sign-in from taskbar

        const messenger = document.getElementById('messenger-window');
        messenger.classList.remove('hidden');
        messenger.style.top = '20px';
        messenger.style.left = '50%';
        messenger.style.transform = 'translateX(-50%)';
        messenger.style.width = '820px';
        messenger.style.height = 'calc(100vh - 76px)';
        messenger.style.zIndex = ++Desktop.zIndexCounter;

        Desktop.openApps.add('messenger');
        Desktop.addTaskbarItem('messenger');

        Effects.playSound('message');
        this.setupEventListeners();

        // Start the story
        await this.wait(1000);
        this.playNode('intro');
    },

    // ==================== EVENT LISTENERS ====================

    setupEventListeners() {
        // Nudge buttons (sidebar + chat header)
        document.querySelectorAll('.nudge-btn, .nudge-btn-sidebar').forEach(btn => {
            btn.addEventListener('click', () => {
                Effects.playSound('nudge');
                Effects.screenShake(500);
                this.addMessage('system', 'You sent a Nudge! 👊');
            });
        });

        // Webcam button
        document.getElementById('webcam-btn').addEventListener('click', () => {
            if (this.currentPhase === PHASES.EVIL || this.currentPhase === PHASES.CREEPY) {
                Effects.showFakeError("chatterbox.exe",
                    "WARNING: Webcam access denied.\nAnother application is currently using the webcam.\n\nProcess: unknown_process.exe");
            } else {
                this.addMessage('system', 'Connecting webcam...');
                setTimeout(() => {
                    this.addMessage('system', 'No one accepted the webcam invitation.');
                }, 2000);
            }
        });

        // Call button
        document.getElementById('call-btn').addEventListener('click', () => {
            if (this.currentPhase === PHASES.EVIL || this.currentPhase === PHASES.CREEPY) {
                Effects.showFakeError("chatterbox.exe",
                    "Call failed.\nConnection intercepted by unknown process.");
            } else {
                this.addMessage('system', 'Calling the squad...');
                setTimeout(() => {
                    this.addMessage('system', 'No answer.');
                }, 3000);
            }
        });

        // Close button
        document.getElementById('close-messenger').addEventListener('click', () => {
            if (this.currentPhase !== PHASES.NORMAL) {
                Effects.showFakeError("chatterbox.exe",
                    "This action has been blocked.\n\nYou can't leave.");
                Effects.screenShake(300);
            } else {
                Desktop.closeApp('messenger');
            }
        });

        // Error popup buttons - close on click
        const popupBtns = ['error-ok', 'error-close-x', 'error-ok-2', 'error-close-x-2', 'dialog-ok', 'dialog-close'];
        popupBtns.forEach(id => {
            const el = document.getElementById(id);
            if (el) {
                el.addEventListener('click', () => {
                    el.closest('.fake-error').classList.add('hidden');
                });
            }
        });

        // Menu system
        this.setupMenus();

        // Close menus when clicking elsewhere
        document.addEventListener('click', (e) => {
            if (!e.target.closest('.menu-dropdown')) {
                document.querySelectorAll('.menu-dropdown').forEach(m => m.classList.remove('open'));
            }
        });

        // Start button horror effect (normal start menu handled by desktop.js)
        // Just add horror-phase override
        document.getElementById('start-button').addEventListener('click', () => {
            if (this.currentPhase === PHASES.EVIL || this.currentPhase === PHASES.FINALE) {
                Effects.screenShake(200);
                Effects.playSound('error');
            }
        });
    },

    // ==================== MENU SYSTEM ====================

    setupMenus() {
        // Toggle dropdowns on click
        document.querySelectorAll('.menu-item').forEach(item => {
            item.addEventListener('click', (e) => {
                e.stopPropagation();
                const dropdown = item.closest('.menu-dropdown');
                const wasOpen = dropdown.classList.contains('open');
                document.querySelectorAll('.menu-dropdown').forEach(m => m.classList.remove('open'));
                if (!wasOpen) dropdown.classList.add('open');
            });
        });

        // File > Sign Out
        document.getElementById('menu-signout').addEventListener('click', () => {
            if (this.currentPhase !== PHASES.NORMAL) {
                Effects.showFakeError("chatterbox.exe", "Sign out has been disabled.\n\nACCESS DENIED.");
                Effects.playSound('error');
            } else {
                this.showDialog('Sign Out', 'ℹ️', "Are you sure you want to sign out?\n\n(You can't sign out during a conversation!)");
            }
            this.closeMenus();
        });

        // File > Exit
        document.getElementById('menu-exit').addEventListener('click', () => {
            if (this.currentPhase !== PHASES.NORMAL) {
                Effects.showFakeError("chatterbox.exe", "Exit has been blocked.\n\nYou can't leave.");
                Effects.screenShake(300);
            } else {
                this.showDialog('Exit', 'ℹ️', "You can't exit ChatterBox right now. Your friends are online!");
            }
            this.closeMenus();
        });

        // Actions > Nudge
        document.getElementById('menu-nudge').addEventListener('click', () => {
            Effects.playSound('nudge');
            Effects.screenShake(500);
            this.addMessage('system', 'You sent a Nudge! 👊');
            this.closeMenus();
        });

        // Actions > Wink
        document.getElementById('menu-wink').addEventListener('click', () => {
            Effects.playSound('message');
            this.addMessage('system', 'You sent a Wink! 😉');
            this.closeMenus();
        });

        // Tools > Options
        document.getElementById('menu-options').addEventListener('click', () => {
            if (this.currentPhase === PHASES.EVIL) {
                Effects.showFakeError("chatterbox.exe",
                    "Options have been locked.\n\nAll settings are now controlled externally.");
                Effects.playSound('error');
            } else {
                this.showDialog('Options', '⚙️',
                    'ChatterBox Options\n\nGeneral | Privacy | Connection | Alerts\n\nAll settings are at their default values.');
            }
            this.closeMenus();
        });

        // Help > About
        document.getElementById('menu-about').addEventListener('click', () => {
            this.showDialog('About ChatterBox', '💬',
                'ChatterBox Messenger\nVersion 3.2.1\n\n© 2009 ChatterBox Communications\nAll rights reserved.\n\n"Connecting you with friends!"');
            this.closeMenus();
        });
    },

    closeMenus() {
        document.querySelectorAll('.menu-dropdown').forEach(m => m.classList.remove('open'));
    },

    showDialog(title, icon, message) {
        Desktop.showDialog(title, icon, message);
    },

    // ==================== NODE-BASED STORY ENGINE ====================

    async playNode(nodeId) {
        if (this.gameEnded) return;

        const node = storyNodes[nodeId];
        if (!node) {
            console.error(`[GAME] Node not found: ${nodeId}`);
            return;
        }

        this.currentNode = nodeId;
        this.processing = true;

        console.log(`[GAME] Playing node: ${nodeId} (phase: ${node.phase})`);

        // Phase transition if phase changed
        if (node.phase !== this.currentPhase) {
            await this.handlePhaseChange(node.phase);
        }

        // Run transition sequence if present
        if (node.transition) {
            await this.runTransition(node.transition);
        }

        // Run onEnter callback
        if (node.onEnter) {
            node.onEnter();
        }

        // Run effects
        if (node.effects && node.effects.length > 0) {
            Effects.runEffects(node.effects);
        }

        // Display messages
        if (node.messages && node.messages.length > 0) {
            await this.displayMessages(node.messages);
        }

        // Handle choices / auto-advance / end
        if (node.isEnd) {
            this.handleGameEnd();
            return;
        }

        // Check for choiceBuilder (dynamic choices based on flags)
        const choices = node.choiceBuilder ? node.choiceBuilder() : node.choices;

        if (choices && choices.length > 0) {
            this.showChoices(choices);
        } else if (node.next) {
            // Auto-advance to next node
            const delay = node.autoAdvanceDelay || 2000;
            await this.wait(delay);
            this.playNode(node.next);
        }

        this.processing = false;
    },

    // ==================== MESSAGE DISPLAY ====================

    async displayMessages(messages) {
        for (const msg of messages) {
            // Check condition (flag-based filtering)
            if (msg.condition && !msg.condition()) {
                continue;
            }

            // Typing indicators and delays
            if (msg.sender === 'system') {
                await this.wait(msg.delay || 1000);
            } else if (msg.sender === 'hacker') {
                // Hacker typing — show creepy typing indicator
                this.showHackerTyping();
                await this.wait(msg.delay || 2000);
                this.hideHackerTyping();
            } else {
                // Friends typing
                this.showTyping(msg.sender);
                await this.wait(msg.delay || 1500);
                this.hideTyping();
            }

            // Add the message
            this.addMessage(msg.sender, msg.text, {
                image: msg.image
            });

            // Sound effects
            if (msg.sender === 'hacker') {
                Effects.playSound('glitch');
            } else if (msg.sender !== 'system') {
                Effects.playSound('message');
            }
        }
    },

    // ==================== MESSAGE RENDERING ====================

    addMessage(sender, text, options = {}) {
        const container = document.getElementById('messages');
        if (!container) return;

        const time = `${this.gameTime.hours}:${this.gameTime.minutes.toString().padStart(2, '0')} PM`;

        // System messages
        if (sender === 'system') {
            const sysMsg = document.createElement('div');
            sysMsg.className = 'msg-system';
            sysMsg.textContent = text;
            container.appendChild(sysMsg);
            this.scrollToBottom();
            return;
        }

        // Regular message wrapper
        const msgWrap = document.createElement('div');
        msgWrap.className = 'msg-line';

        // Sender name
        const senderSpan = document.createElement('span');
        senderSpan.className = 'msg-sender';

        let displayName = '';
        switch (sender) {
            case 'alex':
                displayName = 'Alex';
                senderSpan.classList.add('member-color-alex');
                break;
            case 'caedmon':
                displayName = 'Caedmon';
                senderSpan.classList.add('member-color-caedmon');
                break;
            case 'eli':
                displayName = 'Eli';
                senderSpan.classList.add('member-color-eli');
                break;
            case 'you':
                displayName = 'You';
                senderSpan.classList.add('member-color-you');
                break;
            case 'hacker':
                displayName = hackerDisplayName;
                senderSpan.classList.add('member-color-hacker');
                break;
        }
        senderSpan.textContent = displayName;

        const timeSpan = document.createElement('span');
        timeSpan.className = 'msg-timestamp';
        timeSpan.textContent = ` (${time})`;

        msgWrap.appendChild(senderSpan);
        msgWrap.appendChild(document.createTextNode(' says: '));
        msgWrap.appendChild(timeSpan);
        container.appendChild(msgWrap);

        // Message text
        const textEl = document.createElement('div');
        textEl.className = 'msg-text';

        if (sender === 'hacker') {
            textEl.classList.add('hacker-msg');
        }

        textEl.textContent = text;
        container.appendChild(textEl);

        // Image attachment
        if (options.image) {
            const imgWrap = document.createElement('div');
            imgWrap.className = 'msg-image-wrap';
            const img = document.createElement('img');
            img.className = 'msg-image';
            img.src = options.image;
            img.alt = 'Sent image';
            img.onerror = () => { img.style.display = 'none'; };
            imgWrap.appendChild(img);
            container.appendChild(imgWrap);
        }

        this.scrollToBottom();
    },

    scrollToBottom() {
        const container = document.getElementById('messages');
        if (container) {
            requestAnimationFrame(() => {
                container.scrollTop = container.scrollHeight;
            });
        }
    },

    // ==================== TYPING INDICATORS ====================

    showTyping(sender) {
        const el = document.getElementById('typing-indicator');
        const textEl = document.getElementById('typing-text');
        if (el && textEl) {
            let name = sender.charAt(0).toUpperCase() + sender.slice(1);
            textEl.textContent = `${name} is typing...`;
            el.classList.remove('hidden');
        }
    },

    hideTyping() {
        const el = document.getElementById('typing-indicator');
        if (el) el.classList.add('hidden');
    },

    showHackerTyping() {
        const el = document.getElementById('typing-indicator');
        const textEl = document.getElementById('typing-text');
        if (el && textEl) {
            textEl.textContent = `${hackerDisplayName} is typing...`;
            textEl.style.color = '#cc2233';
            el.classList.remove('hidden');
        }
    },

    hideHackerTyping() {
        const el = document.getElementById('typing-indicator');
        const textEl = document.getElementById('typing-text');
        if (el) el.classList.add('hidden');
        if (textEl) textEl.style.color = '';
    },

    // ==================== CHOICE SYSTEM ====================

    showChoices(choices) {
        const container = document.getElementById('choices');
        container.innerHTML = '';

        choices.forEach((choice, index) => {
            const btn = document.createElement('button');
            btn.className = 'choice-btn';
            btn.textContent = choice.text;

            btn.addEventListener('click', () => {
                if (this.processing) return;
                this.handleChoice(choice);
            });

            container.appendChild(btn);
        });
    },

    clearChoices() {
        const container = document.getElementById('choices');
        container.innerHTML = '<div class="waiting-text">Waiting for messages...</div>';
    },

    showBlockedChoices() {
        const container = document.getElementById('choices');
        container.innerHTML = '<div class="choice-blocked-text">ACCESS DENIED — Input disabled</div>';
    },

    async handleChoice(choice) {
        this.processing = true;

        // Disable all choice buttons
        const container = document.getElementById('choices');
        container.querySelectorAll('.choice-btn').forEach(btn => {
            btn.disabled = true;
        });

        // Set flag if choice has one
        if (choice.setFlag && flags.hasOwnProperty(choice.setFlag)) {
            flags[choice.setFlag] = true;
            console.log(`[GAME] Flag set: ${choice.setFlag}`);
        }

        // Send player's message
        this.addMessage('you', choice.text);
        Effects.playSound('send');

        // Clear choices area
        await this.wait(500);
        this.clearChoices();

        // Navigate to next node
        if (choice.next) {
            await this.wait(1500);
            this.playNode(choice.next);
        }
    },

    // ==================== PHASE TRANSITIONS ====================

    async handlePhaseChange(newPhase) {
        const oldPhase = this.currentPhase;
        this.currentPhase = newPhase;

        console.log(`[GAME] Phase change: ${oldPhase} → ${newPhase}`);

        // Update body CSS class
        Effects.setPhaseClass(newPhase);

        // Start random ambient effects
        Effects.startRandomEffects(newPhase);

        // Phase-specific setup
        switch (newPhase) {
            case PHASES.UNEASY:
                Effects.setStatusBar('🟡 Connection unstable');
                // Start subtle anxiety
                Effects.startRedshift();
                break;
            case PHASES.CREEPY:
                Effects.setStatusBar('🔴 WARNING: Connection compromised');
                this.startHackerTaunts();
                // Horror desktop effects
                Desktop.changeWallpaper('horror');
                Desktop.showHorrorIcons();
                Desktop.corruptNotepad();
                Desktop.addHorrorRecycleBin();
                // Psychological effects
                Effects.startAnxiety();
                Effects.playSound('dread');
                break;
            case PHASES.EVIL:
                Effects.setStatusBar('☠️ WARNING: Intruder detected');
                Effects.glitchTitle(8000);
                // More horror desktop
                Desktop.changeWallpaper('red');
                Desktop.corruptPhotos();
                // Intense psychological effects
                Effects.startAnxiety(true);
                Effects.startHeartbeat();
                break;
            case PHASES.FINALE:
                Effects.setStatusBar('☠️ Connection terminated.');
                Effects.stopRandomEffects();
                this.stopHackerTaunts();
                Desktop.changeWallpaper('static');
                // Stop all horror effects
                Effects.stopAnxiety();
                Effects.stopHeartbeat();
                Effects.stopRedshift();
                Effects.stopEyeWatcher();
                Effects.hideWebcamIndicator();
                break;
        }
    },

    async runTransition(transition) {
        // Black screen
        if (transition.blackScreenText) {
            const duration = transition.blackScreenDuration || 4500;
            await Effects.blackScreen(transition.blackScreenText, duration);
        }

        // Hacker console lines
        if (transition.hackerConsoleLines) {
            await Effects.showHackerConsole(transition.hackerConsoleLines);
        }

        // Fake error 1
        if (transition.fakeError) {
            await Effects.showFakeError(
                transition.fakeError.title,
                transition.fakeError.message
            );
        }

        // Fake error 2
        if (transition.fakeError2) {
            await this.wait(500);
            await Effects.showSecondError(
                transition.fakeError2.title,
                transition.fakeError2.message
            );
        }

        // Any transition effects
        if (transition.effects) {
            await Effects.runEffects(transition.effects);
        }
    },

    // ==================== HACKER TAUNTS ====================
    // Periodic taunting messages from the hacker between story beats

    startHackerTaunts() {
        if (this.hackerTauntTimer) return;

        const taunts = [
            "I can see your screen right now 😊",
            "Are you scared yet?",
            "You can't close the app. I disabled that.",
            "Don't bother changing your password. I'll just get it again.",
            "I wonder what other secrets your friends have...",
            "This is fun. For me, at least.",
            "Your webcam light flickered just now. Did you notice?",
            "I've been watching for weeks. You just didn't know.",
        ];
        let tauntIndex = 0;

        const scheduleTaunt = () => {
            const delay = 25000 + Math.random() * 20000;
            this.hackerTauntTimer = setTimeout(() => {
                if (this.gameEnded || !this.processing === false) {
                    scheduleTaunt();
                    return;
                }
                // Only taunt if we're not in the middle of displaying messages
                if (!this.processing && tauntIndex < taunts.length) {
                    this.addHackerTaunt(taunts[tauntIndex]);
                    tauntIndex++;
                }
                scheduleTaunt();
            }, delay);
        };
        scheduleTaunt();
    },

    stopHackerTaunts() {
        if (this.hackerTauntTimer) {
            clearTimeout(this.hackerTauntTimer);
            this.hackerTauntTimer = null;
        }
    },

    addHackerTaunt(text) {
        const container = document.getElementById('messages');
        const msgEl = document.createElement('div');
        msgEl.className = 'msg-system';
        msgEl.style.cssText = 'color:#cc2233;font-weight:bold;font-style:normal;font-family:"Courier New",monospace';
        msgEl.textContent = `[${hackerDisplayName}]: ${text}`;
        container.appendChild(msgEl);
        this.scrollToBottom();
        Effects.playSound('glitch');
    },

    // ==================== MEMBER LIST MANAGEMENT ====================

    showHackerMember() {
        const el = document.getElementById('member-hacker');
        if (el) {
            el.classList.remove('hidden');
            el.style.animation = 'hackerFlash 0.5s ease 3';
        }
        // Update hacker name display
        const nameEl = document.getElementById('hacker-name');
        if (nameEl) nameEl.textContent = hackerDisplayName;
        this.updateMemberCount();
        Effects.playSound('error');
    },

    hideHackerMember() {
        const el = document.getElementById('member-hacker');
        if (el) el.classList.add('hidden');
        this.updateMemberCount();
    },

    setMemberOffline(contactId) {
        // Update status dot
        const dot = document.getElementById(`${contactId}-dot`);
        if (dot) {
            dot.className = 'member-status-dot offline';
        }

        // Update mood text
        const mood = document.getElementById(`${contactId}-mood`);
        if (mood) mood.textContent = 'Offline';

        // Grey out member item
        const member = document.getElementById(`member-${contactId}`);
        if (member) {
            member.classList.add('offline-member');
        }

        // Update member count in header
        this.updateMemberCount();
    },

    updateMemberCount() {
        const onlineCount = ['alex', 'caedmon', 'eli'].filter(id => {
            const dot = document.getElementById(`${id}-dot`);
            return dot && !dot.classList.contains('offline');
        }).length + 1; // +1 for player

        const headerInfo = document.getElementById('chat-header-info');
        if (headerInfo) {
            headerInfo.textContent = `— ${onlineCount} members`;
        }
        const statusContacts = document.getElementById('status-contacts');
        if (statusContacts) {
            statusContacts.textContent = `${onlineCount} members online`;
        }
        const subheader = document.querySelector('.member-list-subheader');
        if (subheader) {
            subheader.textContent = `Group Chat — ${onlineCount} members`;
        }
    },

    // ==================== GAME END ====================

    async handleGameEnd() {
        this.gameEnded = true;
        this.stopHackerTaunts();
        Effects.stopRandomEffects();
        if (this.timeInterval) clearInterval(this.timeInterval);

        Effects.corruptTitle("ChatterBox Messenger — [SESSION TERMINATED]");
        Effects.glitchTaskbarTime();

        this.showBlockedChoices();
    },

    // ==================== UTILITY ====================

    wait(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    },
};

// ============================================================
// START
// ============================================================
window.addEventListener('DOMContentLoaded', () => {
    Game.init();
});
