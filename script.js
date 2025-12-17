document.addEventListener("DOMContentLoaded", function () {

    // ------------------------------
    // 1. BOOT SEQUENCE
    // ------------------------------
    const bootScreen = document.getElementById('boot-screen');
    const progressBar = document.querySelector('.progress-fill');

    // Simulate boot
    setTimeout(() => {
        progressBar.style.width = "100%";
    }, 500);

    setTimeout(() => {
        bootScreen.style.opacity = "0";
        setTimeout(() => {
            bootScreen.style.display = "none";
        }, 500);
    }, 3500); // 3.5s boot time

    // ------------------------------
    // 2. CLOCK
    // ------------------------------
    function updateClock() {
        const now = new Date();
        const hours = String(now.getHours()).padStart(2, '0');
        const minutes = String(now.getMinutes()).padStart(2, '0');
        document.getElementById('clock').textContent = `${hours}:${minutes}`;
    }
    setInterval(updateClock, 1000);
    updateClock();

    // ------------------------------
    // 3. WINDOW MANAGER
    // ------------------------------
    let zIndexCounter = 100;
    const taskbarApps = document.getElementById('taskbar-apps');

    window.openWindow = function (appId) {
        const win = document.getElementById(`window-${appId}`);
        if (!win) return;

        // Show window
        win.style.display = 'flex';
        bringToFront(win);

        // Add to taskbar if not exists
        if (!document.getElementById(`taskbar-${appId}`)) {
            const taskItem = document.createElement('div');
            taskItem.className = 'taskbar-item active';
            taskItem.id = `taskbar-${appId}`;
            taskItem.innerHTML = `<span>${appId.charAt(0).toUpperCase() + appId.slice(1)}</span>`;
            taskItem.onclick = () => toggleWindow(appId);
            taskbarApps.appendChild(taskItem);
        }

        // Close start menu if open
        document.getElementById('start-menu').classList.remove('show');
    };

    window.closeWindow = function (appId) {
        const win = document.getElementById(`window-${appId}`);
        if (win) win.style.display = 'none';

        // Remove from taskbar
        const taskItem = document.getElementById(`taskbar-${appId}`);
        if (taskItem) taskItem.remove();
    };

    window.minimizeWindow = function (appId) {
        const win = document.getElementById(`window-${appId}`);
        if (win) win.style.display = 'none';

        const taskItem = document.getElementById(`taskbar-${appId}`);
        if (taskItem) taskItem.classList.remove('active');
    };

    window.maximizeWindow = function (appId) {
        const win = document.getElementById(`window-${appId}`);
        if (!win) return;

        if (win.style.width === '100%') {
            // Restore
            win.style.width = '600px';
            win.style.height = '400px';
            win.style.top = '10%';
            win.style.left = '10%';
        } else {
            // Maximize
            win.style.width = '100%';
            win.style.height = 'calc(100% - 50px)';
            win.style.top = '0';
            win.style.left = '0';
        }
        bringToFront(win);
    };

    function toggleWindow(appId) {
        const win = document.getElementById(`window-${appId}`);
        const taskItem = document.getElementById(`taskbar-${appId}`);

        if (win.style.display === 'none') {
            win.style.display = 'flex';
            bringToFront(win);
            taskItem.classList.add('active');
        } else {
            // If focused, minimize. If not focused, focus.
            if (parseInt(win.style.zIndex) === zIndexCounter) {
                win.style.display = 'none';
                taskItem.classList.remove('active');
            } else {
                bringToFront(win);
            }
        }
    }

    function bringToFront(win) {
        zIndexCounter++;
        win.style.zIndex = zIndexCounter;

        // Update taskbar active state
        document.querySelectorAll('.taskbar-item').forEach(item => item.classList.remove('active'));
        const appId = win.id.replace('window-', '');
        const taskItem = document.getElementById(`taskbar-${appId}`);
        if (taskItem) taskItem.classList.add('active');
    }

    // Make windows draggable
    document.querySelectorAll('.window').forEach(win => {
        const header = win.querySelector('.window-header');
        makeDraggable(win, header);

        win.addEventListener('mousedown', () => bringToFront(win));
    });

    // ------------------------------
    // 4. DRAG LOGIC
    // ------------------------------
    function makeDraggable(element, handle) {
        let pos1 = 0, pos2 = 0, pos3 = 0, pos4 = 0;

        handle.onmousedown = dragMouseDown;

        function dragMouseDown(e) {
            e = e || window.event;
            e.preventDefault();
            // Get mouse cursor position at startup
            pos3 = e.clientX;
            pos4 = e.clientY;
            document.onmouseup = closeDragElement;
            document.onmousemove = elementDrag;
        }

        function elementDrag(e) {
            e = e || window.event;
            e.preventDefault();
            // Calculate new cursor position
            pos1 = pos3 - e.clientX;
            pos2 = pos4 - e.clientY;
            pos3 = e.clientX;
            pos4 = e.clientY;
            // Set element's new position
            element.style.top = (element.offsetTop - pos2) + "px";
            element.style.left = (element.offsetLeft - pos1) + "px";
        }

        function closeDragElement() {
            // Stop moving when mouse button is released
            document.onmouseup = null;
            document.onmousemove = null;
        }
    }

    // ------------------------------
    // 5. START MENU
    // ------------------------------
    window.toggleStartMenu = function () {
        const menu = document.getElementById('start-menu');
        menu.classList.toggle('show');
    };

    // Close start menu when clicking outside
    document.addEventListener('click', function (event) {
        const menu = document.getElementById('start-menu');
        const startBtn = document.querySelector('.start-btn');

        if (!menu.contains(event.target) && !startBtn.contains(event.target)) {
            menu.classList.remove('show');
        }
    });

    // ------------------------------
    // 6. TERMINAL LOGIC
    // ------------------------------
    const termInput = document.getElementById('terminal-input');
    if (termInput) {
        termInput.addEventListener('keydown', function (e) {
            if (e.key === 'Enter') {
                const command = this.value.toLowerCase().trim();
                const output = document.querySelector('.terminal-body');

                // Create output line
                const line = document.createElement('p');
                line.textContent = `user@soleneos:~$ ${this.value}`;
                output.insertBefore(line, this.parentElement);

                // Process command
                const response = document.createElement('p');
                response.style.color = '#ccc';

                switch (command) {
                    case 'help':
                        response.innerHTML = "Available commands: <br> - help: Show this message <br> - about: Open About Me <br> - projects: Open Projects <br> - clear: Clear terminal";
                        break;
                    case 'about':
                        response.textContent = "Opening About Me...";
                        openWindow('about');
                        break;
                    case 'projects':
                        response.textContent = "Opening Projects...";
                        openWindow('projects');
                        break;
                    case 'clear':
                        output.innerHTML = '';
                        output.appendChild(this.parentElement);
                        this.value = '';
                        this.focus();
                        return; // Exit early
                    default:
                        response.textContent = `Command not found: ${command}`;
                }

                output.insertBefore(response, this.parentElement);
                this.value = '';

                // Scroll to bottom
                output.scrollTop = output.scrollHeight;
            }
        });
    }
});
