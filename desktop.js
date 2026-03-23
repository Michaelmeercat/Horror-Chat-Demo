// ============================================================
// DESKTOP ENGINE - Windows XP Desktop System
// Handles: window management, Start menu, desktop icons,
//          drag, taskbar, volume, calculator, minesweeper,
//          control panel, photos viewer, horror desktop effects
// ============================================================

// Global volume (0-100)
let globalVolume = 80;
let globalMuted = false;

const Desktop = {
    zIndexCounter: 20,
    openApps: new Set(),
    dragState: null,

    // App name → window element ID mapping
    appWindows: {
        mycomputer: 'mycomputer-window',
        mydocuments: 'mydocuments-window',
        myphotos: 'myphotos-window',
        notepad: 'notepad-window',
        recyclebin: 'recyclebin-window',
        chatterbox: 'signin-window',
        messenger: 'messenger-window',
        calculator: 'calculator-window',
        minesweeper: 'minesweeper-window',
        controlpanel: 'controlpanel-window',
    },

    // App name → taskbar label
    appLabels: {
        mycomputer: '💻 My Computer',
        mydocuments: '📁 My Documents',
        myphotos: '📸 My Photos',
        notepad: '📝 Notepad',
        recyclebin: '🗑️ Recycle Bin',
        chatterbox: '💬 ChatterBox',
        messenger: '💬 ChatterBox Messenger',
        calculator: '🧮 Calculator',
        minesweeper: '💣 Minesweeper',
        controlpanel: '⚙️ Control Panel',
    },

    // ==================== INITIALIZATION ====================

    init() {
        this.setupStartMenu();
        this.setupDesktopClicks();
        this.setupDrag();

        // Close volume popup when clicking elsewhere
        document.addEventListener('click', (e) => {
            if (!e.target.closest('#volume-popup') && !e.target.closest('#tray-volume')) {
                document.getElementById('volume-popup').classList.add('hidden');
            }
        });
    },

    setupStartMenu() {
        const startBtn = document.getElementById('start-button');
        const startMenu = document.getElementById('start-menu');

        startBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            startMenu.classList.toggle('hidden');
        });

        document.addEventListener('click', (e) => {
            if (!e.target.closest('#start-menu') && !e.target.closest('#start-button')) {
                startMenu.classList.add('hidden');
            }
        });

        startMenu.addEventListener('click', () => {
            setTimeout(() => startMenu.classList.add('hidden'), 100);
        });
    },

    setupDesktopClicks() {
        const desktop = document.getElementById('xp-desktop');
        if (desktop) {
            desktop.addEventListener('click', (e) => {
                if (e.target === desktop || e.target.classList.contains('desktop-icons')) {
                    document.querySelectorAll('.desktop-icon.selected').forEach(i => i.classList.remove('selected'));
                }
            });
        }

        document.querySelectorAll('.desktop-icon').forEach(icon => {
            icon.addEventListener('click', (e) => {
                e.stopPropagation();
                document.querySelectorAll('.desktop-icon.selected').forEach(i => i.classList.remove('selected'));
                icon.classList.add('selected');
            });
        });
    },

    // ==================== WINDOW MANAGEMENT ====================

    openApp(appName) {
        document.getElementById('start-menu').classList.add('hidden');

        // Special: chatterbox opens sign-in if messenger not open
        if (appName === 'chatterbox') {
            if (this.openApps.has('messenger')) {
                this.focusApp('messenger');
                return;
            }
            const signIn = document.getElementById('signin-window');
            signIn.classList.remove('hidden');
            signIn.style.zIndex = ++this.zIndexCounter;
            this.openApps.add('chatterbox');
            this.addTaskbarItem('chatterbox');
            return;
        }

        // Init minesweeper on first open
        if (appName === 'minesweeper' && !Mines.initialized) {
            Mines.reset();
        }

        const winId = this.appWindows[appName];
        if (!winId) return;

        const win = document.getElementById(winId);
        if (!win) return;

        win.classList.remove('hidden');
        win.style.zIndex = ++this.zIndexCounter;

        if (!win.style.top || win.style.top === '') {
            const offset = (this.openApps.size * 30) % 150;
            win.style.top = (60 + offset) + 'px';
            win.style.left = (80 + offset) + 'px';
        }

        if (!this.openApps.has(appName)) {
            this.openApps.add(appName);
            this.addTaskbarItem(appName);
        }

        this.focusApp(appName);
    },

    closeApp(appName) {
        if (appName === 'messenger' && typeof Game !== 'undefined' && Game.currentPhase !== 'normal') {
            Effects.showFakeError("chatterbox.exe", "This action has been blocked.\n\nYou can't leave.");
            Effects.screenShake(300);
            return;
        }

        const winId = this.appWindows[appName];
        if (winId) document.getElementById(winId).classList.add('hidden');

        if (appName === 'chatterbox') {
            document.getElementById('signin-window').classList.add('hidden');
        }

        this.openApps.delete(appName);
        this.removeTaskbarItem(appName);
    },

    minimizeApp(appName) {
        const winId = this.appWindows[appName];
        if (winId) document.getElementById(winId).classList.add('hidden');
        if (appName === 'chatterbox') {
            document.getElementById('signin-window').classList.add('hidden');
        }
    },

    maximizeApp(winId) {
        const win = document.getElementById(winId);
        if (!win) return;

        if (win.classList.contains('maximized')) {
            win.classList.remove('maximized');
            win.style.top = win.dataset.prevTop || '60px';
            win.style.left = win.dataset.prevLeft || '80px';
            win.style.width = win.dataset.prevWidth || '';
            win.style.height = win.dataset.prevHeight || '';
        } else {
            win.dataset.prevTop = win.style.top;
            win.dataset.prevLeft = win.style.left;
            win.dataset.prevWidth = win.style.width;
            win.dataset.prevHeight = win.style.height;
            win.classList.add('maximized');
            win.style.top = '0';
            win.style.left = '0';
            win.style.width = '100%';
            win.style.height = 'calc(100vh - 36px)';
        }
    },

    focusApp(appName) {
        const winId = this.appWindows[appName];
        if (!winId) return;
        const win = document.getElementById(winId);
        if (win) {
            win.style.zIndex = ++this.zIndexCounter;
            win.classList.remove('hidden');
        }

        document.querySelectorAll('.taskbar-item').forEach(item => item.classList.remove('active'));
        const taskItem = document.querySelector(`.taskbar-item[data-app="${appName}"]`);
        if (taskItem) taskItem.classList.add('active');
    },

    // ==================== TASKBAR ====================

    addTaskbarItem(appName) {
        const container = document.getElementById('taskbar-items');
        if (container.querySelector(`[data-app="${appName}"]`)) return;

        const item = document.createElement('div');
        item.className = 'taskbar-item active';
        item.dataset.app = appName;
        item.textContent = this.appLabels[appName] || appName;
        item.addEventListener('click', () => {
            const winId = this.appWindows[appName];
            if (!winId) return;
            const win = document.getElementById(winId);
            if (win.classList.contains('hidden')) {
                this.focusApp(appName);
            } else {
                this.minimizeApp(appName);
            }
        });
        container.appendChild(item);

        document.querySelectorAll('.taskbar-item').forEach(i => i.classList.remove('active'));
        item.classList.add('active');
    },

    removeTaskbarItem(appName) {
        const item = document.querySelector(`.taskbar-item[data-app="${appName}"]`);
        if (item) item.remove();
    },

    // ==================== WINDOW DRAGGING ====================

    setupDrag() {
        document.addEventListener('mousemove', (e) => {
            if (!this.dragState) return;
            const { win, offsetX, offsetY } = this.dragState;
            win.style.left = (e.clientX - offsetX) + 'px';
            win.style.top = (e.clientY - offsetY) + 'px';
            win.style.transform = 'none';
        });

        document.addEventListener('mouseup', () => {
            if (this.dragState) {
                this.dragState = null;
            }
        });
    },

    startDrag(e, winId) {
        const win = document.getElementById(winId);
        if (!win || win.classList.contains('maximized')) return;
        win.style.zIndex = ++this.zIndexCounter;

        const rect = win.getBoundingClientRect();
        this.dragState = {
            win: win,
            offsetX: e.clientX - rect.left,
            offsetY: e.clientY - rect.top,
        };
        e.preventDefault();
    },

    // ==================== VOLUME CONTROL ====================

    toggleVolume() {
        const popup = document.getElementById('volume-popup');
        popup.classList.toggle('hidden');
        popup.style.zIndex = ++this.zIndexCounter + 100;
    },

    setVolume(value) {
        globalVolume = parseInt(value);
        globalMuted = false;
        document.getElementById('volume-value').textContent = globalVolume + '%';
        document.getElementById('volume-mute').checked = false;

        const trayIcon = document.getElementById('tray-volume');
        if (globalVolume === 0) trayIcon.textContent = '🔇';
        else if (globalVolume < 50) trayIcon.textContent = '🔉';
        else trayIcon.textContent = '🔊';

        // Play a test click sound at new volume
        Effects.playSound('type');
    },

    toggleMute(muted) {
        globalMuted = muted;
        const trayIcon = document.getElementById('tray-volume');
        trayIcon.textContent = muted ? '🔇' : '🔊';
    },

    // ==================== PHOTOS VIEWER ====================

    viewPhoto(thumbEl) {
        const img = thumbEl.querySelector('img');
        if (!img) return;
        const viewer = document.getElementById('photo-viewer');
        const viewerImg = document.getElementById('photo-viewer-img');
        viewerImg.src = img.src;
        viewer.classList.remove('hidden');
        viewer.style.zIndex = ++this.zIndexCounter + 100;
    },

    // ==================== CONTROL PANEL SECTIONS ====================

    openCPanelSection(section) {
        let title, icon, msg;

        switch (section) {
            case 'display':
                title = 'Display Properties';
                icon = '🖥️';
                msg = 'Display Properties\n\n' +
                      'Theme: Windows XP (Modified)\n' +
                      'Wallpaper: Bliss.bmp\n' +
                      'Screen Resolution: 1280 x 1024\n' +
                      'Color Quality: Highest (32 bit)\n' +
                      'Refresh Rate: 75 Hz\n\n' +
                      'Screen Saver: Mystify\n' +
                      'Wait: 15 minutes';
                break;
            case 'sound':
                title = 'Sounds and Audio Devices';
                icon = '🔊';
                msg = 'Sounds and Audio Devices\n\n' +
                      'Master Volume: ' + '█'.repeat(Math.floor(globalVolume/10)) + '░'.repeat(10-Math.floor(globalVolume/10)) + ' ' + globalVolume + '%\n' +
                      'Muted: ' + (globalMuted ? 'Yes' : 'No') + '\n\n' +
                      'Sound Scheme: Windows Default\n' +
                      'Audio Device: Realtek HD Audio\n' +
                      'MIDI Output: Microsoft GS Wavetable\n\n' +
                      'Tip: Click the 🔊 icon in the system tray\nto adjust volume quickly.';
                break;
            case 'network':
                title = 'Network Connections';
                icon = '🌐';
                msg = 'Network Connections\n\n' +
                      'Wireless Network Connection\n' +
                      '━━━━━━━━━━━━━━━━━━━━━━━━━━\n' +
                      'Status: Connected\n' +
                      'Network: NETGEAR-5G\n' +
                      'Speed: 54.0 Mbps\n' +
                      'Signal: ████░ Excellent\n\n' +
                      'IP Address: 192.168.1.104\n' +
                      'Subnet Mask: 255.255.255.0\n' +
                      'Gateway: 192.168.1.1\n' +
                      'DNS: 8.8.8.8\n\n' +
                      'Packets Sent: 14,832\n' +
                      'Packets Received: 21,547';
                break;
            case 'users':
                title = 'User Accounts';
                icon = '👤';
                msg = 'User Accounts\n\n' +
                      '👤 Michael (Administrator)\n' +
                      '    Password protected\n' +
                      '    Last login: Today\n\n' +
                      '👤 Mom (Administrator)\n' +
                      '    Password protected\n\n' +
                      '👤 Guest (Limited)\n' +
                      '    Account disabled';
                break;
            case 'security':
                title = 'Windows Security Center';
                icon = '🛡️';
                msg = 'Windows Security Center\n\n' +
                      '🟢 Firewall: ON\n' +
                      '🟡 Automatic Updates: Recommended\n' +
                      '🔴 Virus Protection: NOT FOUND\n\n' +
                      'Windows did not find antivirus software\n' +
                      'on this computer.\n\n' +
                      'Recommendation: Install antivirus\n' +
                      'software immediately.';
                break;
            case 'datetime':
                title = 'Date and Time Properties';
                icon = '🕐';
                const now = new Date();
                msg = 'Date and Time Properties\n\n' +
                      'Date: ' + now.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }) + '\n' +
                      'Time: ' + (typeof Game !== 'undefined' ?
                          Game.gameTime.hours + ':' + String(Game.gameTime.minutes).padStart(2,'0') + ' PM' :
                          now.toLocaleTimeString()) + '\n\n' +
                      'Time Zone: Eastern Standard Time (EST)\n' +
                      'UTC Offset: -05:00\n\n' +
                      'Internet Time: Automatically synchronize\n' +
                      'Server: time.windows.com';
                break;
            default:
                title = section;
                icon = '⚙️';
                msg = 'Settings for ' + section;
        }

        this.showDialog(title, icon, msg);
    },

    // ==================== DIALOGS ====================

    showDialog(title, icon, message) {
        document.getElementById('dialog-icon').textContent = icon;
        document.getElementById('dialog-title').textContent = title;
        document.getElementById('dialog-body-icon').textContent = icon;
        document.getElementById('dialog-message').textContent = message;
        document.getElementById('dialog-popup').classList.remove('hidden');
        document.getElementById('dialog-popup').style.zIndex = ++this.zIndexCounter + 100;
        document.getElementById('start-menu').classList.add('hidden');
    },

    shutdown() {
        document.getElementById('start-menu').classList.add('hidden');

        if (typeof Game !== 'undefined' && Game.currentPhase !== 'normal') {
            Effects.showFakeError("Windows", "Shutdown has been blocked.\n\nA process is preventing shutdown.\nProcess: guest_0.exe\n\nYou cannot shut down right now.");
            Effects.playSound('error');
            Effects.screenShake(300);
            return;
        }

        this.showDialog('Shut Down', '🔴', "Are you sure you want to shut down?\n\n(Your friends are online! Don't leave them hanging.)");
    },

    // ==================== HORROR DESKTOP EFFECTS ====================

    showHorrorIcons() {
        const horrorIcons = document.getElementById('horror-desktop-icons');
        if (horrorIcons) horrorIcons.classList.remove('hidden');
    },

    changeWallpaper(style) {
        const desktop = document.getElementById('xp-desktop');
        if (style === 'horror') {
            desktop.style.background = '#0a0005';
        } else if (style === 'red') {
            desktop.style.background = '#1a0008';
        } else if (style === 'static') {
            desktop.style.background = 'repeating-conic-gradient(#111 0% 25%, #0a0005 0% 50%) 0 0 / 4px 4px';
        }
    },

    corruptPhotos() {
        const grid = document.getElementById('photos-grid');
        if (!grid) return;
        grid.querySelectorAll('.photo-thumb img').forEach(img => {
            img.style.filter = 'hue-rotate(180deg) contrast(2) brightness(0.5)';
        });
    },

    openHorrorFile(type) {
        if (type === 'watching') {
            Effects.showFakeError("i_see_you.exe", "You opened the file.\n\nThat was a mistake.\n\n:)");
            Effects.playSound('horror');
            Effects.screenShake(500);
            Effects.heavyGlitch(2000);
        } else if (type === 'addresses') {
            Effects.showFakeError("addresses.txt", "Alex - [REDACTED], Georgia\nEli - [REDACTED], Georgia\nCaedmon - [REDACTED], North Carolina\nMichael - [REDACTED], Virginia\n\nYou already know I have these.");
            Effects.playSound('glitch');
        }
    },

    corruptNotepad() {
        const textarea = document.getElementById('notepad-text');
        if (textarea) {
            textarea.value = `i read your notes michael.

you should change your school laptop password.
dolphins2024? really?

your wifi password at your dad's house is martinez99.
i already knew that though.

alex's birthday is april 5th.
evelyn will be home alone that day after school.

eli's cat likes to sit by the window.
not anymore.

you should have stayed offline.
you should have stayed with your girlfriend.

but you came back.
and now i'm here.

- guest_0`;
            textarea.style.color = '#cc2233';
            textarea.style.fontFamily = "'Courier New', monospace";
        }
    },

    addHorrorRecycleBin() {
        const win = document.getElementById('recyclebin-window');
        if (!win) return;
        const grid = win.querySelector('.file-grid');
        if (!grid) return;

        const item = document.createElement('div');
        item.className = 'file-item horror-file';
        item.innerHTML = `<div class="file-icon">⚠️</div><div class="file-name" style="color:#cc2233">your_photos.zip</div>`;
        item.ondblclick = () => {
            Effects.showFakeError("your_photos.zip", "This archive contains 247 files.\n\nPhotos of: Alex, Eli, Caedmon, Michael\nDate range: 2023-2025\n\nYou didn't know these existed, did you?");
            Effects.playSound('horror');
        };
        grid.appendChild(item);
    },
};

// ============================================================
// CALCULATOR - Fully functional
// ============================================================
const Calc = {
    display: '0',
    memory: 0,
    current: 0,
    operator: null,
    waitingForOperand: false,

    input(key) {
        const d = document.getElementById('calc-display');

        if (key >= '0' && key <= '9') {
            if (this.waitingForOperand) {
                this.display = key;
                this.waitingForOperand = false;
            } else {
                this.display = this.display === '0' ? key : this.display + key;
            }
        } else if (key === '.') {
            if (this.waitingForOperand) {
                this.display = '0.';
                this.waitingForOperand = false;
            } else if (!this.display.includes('.')) {
                this.display += '.';
            }
        } else if (key === '+' || key === '-' || key === '*' || key === '/') {
            const value = parseFloat(this.display);
            if (this.operator && !this.waitingForOperand) {
                this.current = this.calculate(this.current, value, this.operator);
                this.display = String(this.current);
            } else {
                this.current = value;
            }
            this.operator = key;
            this.waitingForOperand = true;
        } else if (key === '=') {
            const value = parseFloat(this.display);
            if (this.operator) {
                this.display = String(this.calculate(this.current, value, this.operator));
                this.operator = null;
            }
            this.current = 0;
            this.waitingForOperand = true;
        } else if (key === 'C') {
            this.display = '0';
            this.current = 0;
            this.operator = null;
            this.waitingForOperand = false;
        } else if (key === 'CE') {
            this.display = '0';
            this.waitingForOperand = false;
        } else if (key === '←') {
            this.display = this.display.length > 1 ? this.display.slice(0, -1) : '0';
        } else if (key === '±') {
            this.display = String(-parseFloat(this.display));
        } else if (key === '√') {
            this.display = String(Math.sqrt(parseFloat(this.display)));
        } else if (key === '%') {
            this.display = String(parseFloat(this.display) / 100);
        } else if (key === '1/') {
            const v = parseFloat(this.display);
            this.display = v !== 0 ? String(1 / v) : 'Error';
        }

        // Limit display length
        if (this.display.length > 16) this.display = this.display.substring(0, 16);
        d.value = this.display;
    },

    calculate(a, b, op) {
        switch (op) {
            case '+': return a + b;
            case '-': return a - b;
            case '*': return a * b;
            case '/': return b !== 0 ? a / b : 'Error';
            default: return b;
        }
    },

    memoryAction(action) {
        const value = parseFloat(this.display);
        switch (action) {
            case 'MC': this.memory = 0; break;
            case 'MR': this.display = String(this.memory); document.getElementById('calc-display').value = this.display; break;
            case 'MS': this.memory = value; break;
            case 'M+': this.memory += value; break;
        }
    },
};

// ============================================================
// MINESWEEPER - Fully playable
// ============================================================
const Mines = {
    rows: 9,
    cols: 9,
    mineCount: 10,
    grid: [],
    revealed: [],
    flagged: [],
    mines: [],
    gameOver: false,
    initialized: false,
    timerInterval: null,
    time: 0,
    firstClick: true,

    reset() {
        this.initialized = true;
        this.gameOver = false;
        this.firstClick = true;
        this.time = 0;
        if (this.timerInterval) clearInterval(this.timerInterval);
        this.timerInterval = null;

        document.getElementById('mines-face').textContent = '🙂';
        document.getElementById('mines-timer').textContent = '000';
        document.getElementById('mines-counter').textContent = String(this.mineCount).padStart(3, '0');

        // Init empty grid
        this.grid = [];
        this.revealed = [];
        this.flagged = [];
        this.mines = [];

        for (let r = 0; r < this.rows; r++) {
            this.grid[r] = [];
            this.revealed[r] = [];
            this.flagged[r] = [];
            for (let c = 0; c < this.cols; c++) {
                this.grid[r][c] = 0;
                this.revealed[r][c] = false;
                this.flagged[r][c] = false;
            }
        }

        this.render();
    },

    placeMines(excludeR, excludeC) {
        // Place mines, excluding the first click position
        let placed = 0;
        while (placed < this.mineCount) {
            const r = Math.floor(Math.random() * this.rows);
            const c = Math.floor(Math.random() * this.cols);
            if (this.grid[r][c] !== -1 && !(r === excludeR && c === excludeC)) {
                this.grid[r][c] = -1;
                this.mines.push([r, c]);
                placed++;
            }
        }
        // Calculate numbers
        for (let r = 0; r < this.rows; r++) {
            for (let c = 0; c < this.cols; c++) {
                if (this.grid[r][c] === -1) continue;
                let count = 0;
                for (let dr = -1; dr <= 1; dr++) {
                    for (let dc = -1; dc <= 1; dc++) {
                        const nr = r + dr, nc = c + dc;
                        if (nr >= 0 && nr < this.rows && nc >= 0 && nc < this.cols && this.grid[nr][nc] === -1) {
                            count++;
                        }
                    }
                }
                this.grid[r][c] = count;
            }
        }
    },

    render() {
        const container = document.getElementById('mines-grid');
        container.innerHTML = '';
        container.style.gridTemplateColumns = `repeat(${this.cols}, 24px)`;

        for (let r = 0; r < this.rows; r++) {
            for (let c = 0; c < this.cols; c++) {
                const cell = document.createElement('div');
                cell.className = 'mine-cell';
                cell.dataset.r = r;
                cell.dataset.c = c;

                if (this.revealed[r][c]) {
                    cell.classList.add('revealed');
                    if (this.grid[r][c] === -1) {
                        cell.textContent = '💣';
                    } else if (this.grid[r][c] > 0) {
                        cell.textContent = this.grid[r][c];
                        cell.dataset.num = this.grid[r][c];
                    }
                } else if (this.flagged[r][c]) {
                    cell.classList.add('flagged');
                    cell.textContent = '🚩';
                }

                cell.addEventListener('click', () => this.click(r, c));
                cell.addEventListener('contextmenu', (e) => {
                    e.preventDefault();
                    this.flag(r, c);
                });

                container.appendChild(cell);
            }
        }
    },

    click(r, c) {
        if (this.gameOver || this.flagged[r][c] || this.revealed[r][c]) return;

        // First click: place mines (ensures first click is safe)
        if (this.firstClick) {
            this.placeMines(r, c);
            this.firstClick = false;
            this.startTimer();
        }

        if (this.grid[r][c] === -1) {
            // Hit a mine!
            this.revealed[r][c] = true;
            this.gameOver = true;
            document.getElementById('mines-face').textContent = '😵';
            if (this.timerInterval) clearInterval(this.timerInterval);

            // Reveal all mines
            for (const [mr, mc] of this.mines) {
                this.revealed[mr][mc] = true;
            }
            this.render();

            // Highlight the hit mine
            const cells = document.querySelectorAll('.mine-cell');
            cells.forEach(cell => {
                if (parseInt(cell.dataset.r) === r && parseInt(cell.dataset.c) === c) {
                    cell.classList.add('mine-hit');
                }
            });

            Effects.playSound('error');
            return;
        }

        // Reveal this cell
        this.reveal(r, c);
        this.render();
        this.checkWin();
    },

    reveal(r, c) {
        if (r < 0 || r >= this.rows || c < 0 || c >= this.cols) return;
        if (this.revealed[r][c] || this.flagged[r][c]) return;

        this.revealed[r][c] = true;

        // If empty (0), flood-fill reveal neighbors
        if (this.grid[r][c] === 0) {
            for (let dr = -1; dr <= 1; dr++) {
                for (let dc = -1; dc <= 1; dc++) {
                    this.reveal(r + dr, c + dc);
                }
            }
        }
    },

    flag(r, c) {
        if (this.gameOver || this.revealed[r][c]) return;
        this.flagged[r][c] = !this.flagged[r][c];

        const flagCount = this.flagged.flat().filter(Boolean).length;
        document.getElementById('mines-counter').textContent = String(Math.max(0, this.mineCount - flagCount)).padStart(3, '0');

        this.render();
    },

    checkWin() {
        let unrevealed = 0;
        for (let r = 0; r < this.rows; r++) {
            for (let c = 0; c < this.cols; c++) {
                if (!this.revealed[r][c]) unrevealed++;
            }
        }
        if (unrevealed === this.mineCount) {
            this.gameOver = true;
            document.getElementById('mines-face').textContent = '😎';
            if (this.timerInterval) clearInterval(this.timerInterval);
            Effects.playSound('message');
        }
    },

    startTimer() {
        this.timerInterval = setInterval(() => {
            this.time++;
            document.getElementById('mines-timer').textContent = String(Math.min(999, this.time)).padStart(3, '0');
        }, 1000);
    },
};

// ============================================================
// Initialize desktop when DOM is ready
// ============================================================
window.addEventListener('DOMContentLoaded', () => {
    Desktop.init();
});
