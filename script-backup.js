// ===== GLOBAL VARIABLES =====
let currentSection = 'home';
let isPlaying = false;

// ===== DOM ELEMENTS =====
const loadingScreen = document.getElementById('loadingScreen');
const navButtons = document.querySelectorAll('.nav-btn');
const contentSections = document.querySelectorAll('.content-section');
const clockElement = document.getElementById('clock');
const dateElement = document.getElementById('date');
const playButtons = document.querySelectorAll('.play-btn');
const dockItems = document.querySelectorAll('.dock-item');
const contactForm = document.querySelector('.contact-form form');
const wallpaperElement = document.getElementById('wallpaper');

// ===== INITIALIZATION =====
document.addEventListener('DOMContentLoaded', () => {
    initializeApp();
});

function initializeApp() {
    // Initialize wallpaper system
    initializeWallpaper();

    // Hide loading screen after initialization
    setTimeout(() => {
        const loadingScreen = document.getElementById('loadingScreen');
        console.log('Tentando esconder loading screen...');
        
        if (loadingScreen) {
            loadingScreen.style.transition = 'opacity 0.5s ease';
            loadingScreen.style.opacity = '0';
            
            setTimeout(() => {
                loadingScreen.style.display = 'none';
                console.log('Loading screen hidden successfully');
            }, 500);
        } else {
            console.log('Loading screen element not found');
        }
    }, 1000);
    
    // Force hide loading screen after 2 seconds (backup)
    setTimeout(() => {
        const loadingScreen = document.getElementById('loadingScreen');
        if (loadingScreen && loadingScreen.style.display !== 'none') {
            loadingScreen.style.display = 'none';
            console.log('Loading screen forced hidden');
        }
    }, 2000);
    
    // Force show main content after 3 seconds (ultimate backup)
    setTimeout(() => {
        const desktop = document.querySelector('.desktop');
        const loadingScreen = document.getElementById('loadingScreen');
        
        if (desktop && loadingScreen && loadingScreen.style.display !== 'none') {
            loadingScreen.style.display = 'none';
            desktop.style.opacity = '1';
            desktop.style.visibility = 'visible';
            console.log('Desktop forced visible');
        }
    }, 3000);

    // Initialize clock
    updateClock();
    setInterval(updateClock, 1000);

    // Initialize navigation
    initializeNavigation();

    // Initialize music controls
    initializeMusicControls();

    // Initialize dock
    initializeDock();

    // Initialize contact form
    initializeContactForm();

    // Initialize animations
    initializeAnimations();

    // Initialize keyboard shortcuts
    initializeKeyboardShortcuts();
}

// ===== CLOCK FUNCTIONALITY =====
function updateClock() {
    const now = new Date();
    
    // Update time
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    clockElement.textContent = `${hours}:${minutes}`;
    
    // Update date
    const days = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'];
    const months = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
    
    const dayName = days[now.getDay()];
    const day = String(now.getDate()).padStart(2, '0');
    const monthName = months[now.getMonth()];
    const year = now.getFullYear();
    
    dateElement.textContent = `${dayName} ${day} ${monthName} ${year}`;
}

// ===== NAVIGATION SYSTEM =====
function initializeNavigation() {
    navButtons.forEach(button => {
        button.addEventListener('click', () => {
            const targetSection = button.dataset.section;
            switchSection(targetSection);
        });
    });
}

function switchSection(sectionName) {
    // Update navigation buttons
    navButtons.forEach(btn => {
        btn.classList.remove('active');
        if (btn.dataset.section === sectionName) {
            btn.classList.add('active');
        }
    });

    // Update content sections
    contentSections.forEach(section => {
        section.classList.remove('active');
        if (section.id === sectionName) {
            setTimeout(() => {
                section.classList.add('active');
                animateSectionContent(section);
            }, 100);
        }
    });

    currentSection = sectionName;
    
    // Update dock active state
    updateDockActiveState(sectionName);
}

function animateSectionContent(section) {
    const elements = section.querySelectorAll('.section-container > *');
    elements.forEach((element, index) => {
        element.style.opacity = '0';
        element.style.transform = 'translateY(20px)';
        
        setTimeout(() => {
            element.style.transition = 'all 0.6s ease';
            element.style.opacity = '1';
            element.style.transform = 'translateY(0)';
        }, index * 100);
    });
}

// ===== MUSIC CONTROLS =====
function initializeMusicControls() {
    const playButtons = document.querySelectorAll('.play-btn');
    const prevBtn = document.querySelector('.prev-btn');
    const playPauseBtn = document.querySelector('.play-pause-btn');
    const nextBtn = document.querySelector('.next-btn');
    const volumeBtn = document.querySelector('.volume-btn');
    
    // Current track state
    let currentTrack = 1;
    let isPlaying = false;
    let currentProgress = 65;
    let progressInterval;
    
    // Play button functionality
    playButtons.forEach(button => {
        button.addEventListener('click', () => {
            const trackId = button.getAttribute('data-track');
            currentTrack = parseInt(trackId);
            playTrack(trackId);
            updateNowPlaying(trackId);
        });
    });
    
    // Player controls functionality
    if (prevBtn) {
        prevBtn.addEventListener('click', () => {
            currentTrack = currentTrack > 1 ? currentTrack - 1 : 3;
            playTrack(currentTrack);
            updateNowPlaying(currentTrack);
        });
    }
    
    if (playPauseBtn) {
        playPauseBtn.addEventListener('click', () => {
            isPlaying = !isPlaying;
            if (isPlaying) {
                playPauseBtn.textContent = '||';
                startProgressAnimation();
                showNotification('> Tocando música', 'success');
            } else {
                playPauseBtn.textContent = '>';
                stopProgressAnimation();
                showNotification('|| Música pausada', 'info');
            }
        });
    }
    
    if (nextBtn) {
        nextBtn.addEventListener('click', () => {
            currentTrack = currentTrack < 3 ? currentTrack + 1 : 1;
            playTrack(currentTrack);
            updateNowPlaying(currentTrack);
        });
    }
    
    if (volumeBtn) {
        volumeBtn.addEventListener('click', () => {
            showNotification('[] Controle de volume', 'info');
        });
    }
    
    function updateNowPlaying(trackId) {
        const trackInfo = getTrackInfo(trackId);
        
        // Update album art
        const albumArt = document.querySelector('.current-album-art');
        if (albumArt) {
            albumArt.src = `https://via.placeholder.com/200x200/00ffff/000000?text=TRACK${trackId}`;
        }
        
        // Update track info
        const trackTitle = document.querySelector('.track-title');
        const trackArtist = document.querySelector('.track-artist');
        if (trackTitle) trackTitle.textContent = trackInfo.title;
        if (trackArtist) trackArtist.textContent = trackInfo.artist;
        
        // Update album overlay info
        const albumTitle = document.querySelector('.album-title');
        const albumYear = document.querySelector('.album-year');
        const albumRating = document.querySelector('.stars');
        const ratingText = document.querySelector('.rating-text');
        
        if (albumTitle) albumTitle.textContent = trackInfo.album;
        if (albumYear) albumYear.textContent = `Ano: ${trackInfo.year}`;
        if (albumRating) albumRating.textContent = '*'.repeat(trackInfo.rating);
        if (ratingText) ratingText.textContent = `(${trackInfo.rating}.0)`;
        
        // Reset progress
        currentProgress = 0;
        updateProgress();
    }
    
    function startProgressAnimation() {
        stopProgressAnimation();
        progressInterval = setInterval(() => {
            if (currentProgress < 100) {
                currentProgress += 1;
                updateProgress();
            } else {
                // Auto play next track
                currentTrack = currentTrack < 3 ? currentTrack + 1 : 1;
                playTrack(currentTrack);
                updateNowPlaying(currentTrack);
            }
        }, 1000); // Update every second
    }
    
    function stopProgressAnimation() {
        if (progressInterval) {
            clearInterval(progressInterval);
        }
    }
    
    function updateProgress() {
        const progressFill = document.querySelector('.progress-fill');
        const trackTime = document.querySelector('.track-time');
        
        if (progressFill) {
            progressFill.style.width = `${currentProgress}%`;
        }
        
        if (trackTime) {
            const currentTime = Math.floor((currentProgress / 100) * 200); // Assume 200 seconds total
            const minutes = Math.floor(currentTime / 60);
            const seconds = currentTime % 60;
            const totalMinutes = Math.floor(200 / 60);
            const totalSeconds = 200 % 60;
            
            trackTime.textContent = `${minutes}:${seconds.toString().padStart(2, '0')} / ${totalMinutes}:${totalSeconds.toString().padStart(2, '0')}`;
        }
    }
}

function getTrackInfo(trackId) {
    const tracks = {
        1: {
            title: 'Música Incrível 1',
            artist: 'Artista Famoso',
            album: 'Álbum Épico',
            year: '2023',
            rating: 5
        },
        2: {
            title: 'Música Dramática 2',
            artist: 'Banda Lendária',
            album: 'Álbum Clássico',
            year: '2022',
            rating: 4
        },
        3: {
            title: 'Música Eletrônica 3',
            artist: 'DJ Mundial',
            album: 'Álbum Futurista',
            year: '2021',
            rating: 5
        }
    };
    
    return tracks[trackId] || tracks[1];
}

function playTrack(trackId) {
    // Simulate playing a track
    console.log(`Playing track ${trackId}`);
    const trackInfo = getTrackInfo(trackId);
    showNotification(`> Tocando: ${trackInfo.title}`, 'success');
}

// ===== ADMIN PANEL FUNCTIONS =====
let isAdminLoggedIn = false;
let musicPlayerEnabled = true;
let wallpaperSystemEnabled = true;
let animationsEnabled = true;
let notificationsEnabled = true;

// Check admin access on page load
document.addEventListener('DOMContentLoaded', () => {
    checkAdminAccess();
    updateSystemStats();
});

function checkAdminAccess() {
    const adminPassword = localStorage.getItem('adminLoggedIn');
    if (adminPassword === '04012008PVH') {
        showAdminDashboard();
        isAdminLoggedIn = true;
        addSystemLog('Acesso administrativo concedido');
    }
}

function checkAdminAccess() {
    const passwordInput = document.getElementById('adminPassword');
    const password = passwordInput.value;
    
    if (password === '04012008PVH') {
        localStorage.setItem('adminLoggedIn', '04012008PVH');
        showAdminDashboard();
        isAdminLoggedIn = true;
        addSystemLog('Login administrativo bem-sucedido');
        showNotification('[] Acesso concedido ao painel administrativo', 'success');
    } else {
        showNotification('[] Senha incorreta', 'error');
        addSystemLog('Tentativa de acesso falha');
    }
}

function logoutAdmin() {
    localStorage.removeItem('adminLoggedIn');
    hideAdminDashboard();
    isAdminLoggedIn = false;
    addSystemLog('Logout administrativo');
    showNotification('[] Logout do painel administrativo', 'info');
}

function showAdminDashboard() {
    const loginSection = document.getElementById('adminLogin');
    const dashboardSection = document.getElementById('adminDashboard');
    
    if (loginSection && dashboardSection) {
        loginSection.style.display = 'none';
        dashboardSection.style.display = 'grid';
    }
}

function hideAdminDashboard() {
    const loginSection = document.getElementById('adminLogin');
    const dashboardSection = document.getElementById('adminDashboard');
    
    if (loginSection && dashboardSection) {
        loginSection.style.display = 'block';
        dashboardSection.style.display = 'none';
    }
}

function toggleMusicPlayer() {
    musicPlayerEnabled = !musicPlayerEnabled;
    updateFunctionStatus('musicPlayerStatus', musicPlayerEnabled);
    addSystemLog(musicPlayerEnabled ? 'Player de música ativado' : 'Player de música desativado');
    showNotification(musicPlayerEnabled ? '[] Player ativado' : '[] Player desativado', 'info');
}

function toggleWallpaperSystem() {
    wallpaperSystemEnabled = !wallpaperSystemEnabled;
    updateFunctionStatus('wallpaperSystemStatus', wallpaperSystemEnabled);
    addSystemLog(wallpaperSystemEnabled ? 'Sistema de wallpapers ativado' : 'Sistema de wallpapers desativado');
    showNotification(wallpaperSystemEnabled ? '[] Wallpapers ativados' : '[] Wallpapers desativados', 'info');
}

function toggleAnimations() {
    animationsEnabled = !animationsEnabled;
    updateFunctionStatus('animationsStatus', animationsEnabled);
    addSystemLog(animationsEnabled ? 'Animações ativadas' : 'Animações desativadas');
    showNotification(animationsEnabled ? '+ Animações ativadas' : '|| Animações desativadas', 'info');
}

function toggleNotifications() {
    notificationsEnabled = !notificationsEnabled;
    updateFunctionStatus('notificationsStatus', notificationsEnabled);
    addSystemLog(notificationsEnabled ? 'Notificações ativadas' : 'Notificações desativadas');
    showNotification(notificationsEnabled ? '[] Notificações ativadas' : '[] Notificações desativadas', 'info');
}

function updateFunctionStatus(statusId, isEnabled) {
    const statusElement = document.getElementById(statusId);
    if (statusElement) {
        statusElement.textContent = isEnabled ? 'ATIVO' : 'INATIVO';
        statusElement.style.color = isEnabled ? '#00ff00' : '#ff3333';
    }
}

function addNewMusic() {
    const musicName = prompt('Digite o nome da nova música:');
    if (musicName) {
        addMusicToList(musicName);
        addSystemLog(`Música adicionada: ${musicName}`);
        showNotification(`[] Música "${musicName}" adicionada`, 'success');
    }
}

function addMusicToList(musicName) {
    const musicList = document.getElementById('musicListAdmin');
    if (musicList) {
        const musicItem = document.createElement('div');
        musicItem.className = 'music-item-admin';
        musicItem.innerHTML = `
            <span class="music-name">${musicName}</span>
            <button class="remove-music-btn" onclick="removeMusic('${musicName}')">[]</button>
        `;
        musicList.appendChild(musicItem);
        updateMusicCount();
    }
}

function removeMusic(musicName) {
    const musicList = document.getElementById('musicListAdmin');
    if (musicList) {
        const items = musicList.querySelectorAll('.music-item-admin');
        items.forEach(item => {
            if (item.querySelector('.music-name').textContent === musicName) {
                item.remove();
                updateMusicCount();
                addSystemLog(`Música removida: ${musicName}`);
                showNotification(`[] Música "${musicName}" removida`, 'info');
            }
        });
    }
}

function updateMusicCount() {
    const musicList = document.getElementById('musicListAdmin');
    const count = musicList ? musicList.querySelectorAll('.music-item-admin').length : 0;
    const countElement = document.getElementById('totalMusicas');
    if (countElement) {
        countElement.textContent = count;
    }
}

function updateSystemStats() {
    updateMusicCount();
    updateWallpaperCount();
    updatePageCount();
    updateFunctionCount();
}

function updateWallpaperCount() {
    const countElement = document.getElementById('totalWallpapers');
    if (countElement) {
        countElement.textContent = '3';
    }
}

function updatePageCount() {
    const countElement = document.getElementById('totalPages');
    if (countElement) {
        countElement.textContent = '7';
    }
}

function updateFunctionCount() {
    const countElement = document.getElementById('totalFunctions');
    if (countElement) {
        countElement.textContent = '4';
    }
}

function addSystemLog(action) {
    const logsContainer = document.getElementById('systemLogs');
    const logList = logsContainer ? logsContainer.querySelector('.log-list') : null;
    
    if (logList) {
        const logItem = document.createElement('div');
        logItem.className = 'log-item';
        const now = new Date();
        const timeString = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}:${now.getSeconds().toString().padStart(2, '0')}`;
        
        logItem.innerHTML = `
            <span class="log-time">${timeString}</span>
            <span class="log-action">${action}</span>
        `;
        
        // Add to top of logs
        logList.insertBefore(logItem, logList.firstChild);
        
        // Keep only last 10 logs
        const allLogs = logList.querySelectorAll('.log-item');
        if (allLogs.length > 10) {
            for (let i = 10; i < allLogs.length; i++) {
                allLogs[i].remove();
            }
        }
    }
}

// Keyboard shortcut for admin panel (Alt+1)
document.addEventListener('keydown', (e) => {
    // Log all key events for debugging
    console.log(`Key pressed: ${e.key}, Alt: ${e.altKey}, Code: ${e.code}`);
    
    // Check for Alt+1 combination
    if (e.altKey && e.key === '1') {
        e.preventDefault();
        console.log('Alt+1 combination detected!');
        
        if (isAdminLoggedIn) {
            hideAdminDashboard();
            console.log('Hiding admin dashboard');
            showNotification('[] Painel oculto', 'info');
        } else {
            showAdminDashboard();
            console.log('Showing admin dashboard');
            showNotification('[] Painel administrativo exibido', 'success');
        }
    }
});

// Alternative access methods
document.addEventListener('keydown', (e) => {
    // Check for 'a' + '1' combination
    if (e.key === 'a' && e.shiftKey) {
        console.log('Shift+A pressed');
        e.preventDefault();
        
        if (isAdminLoggedIn) {
            hideAdminDashboard();
            showNotification('[] Painel oculto', 'info');
        } else {
            showAdminDashboard();
            showNotification('[] Painel administrativo exibido', 'success');
        }
    }
    
    // Check for 'A' + '1' combination
    if (e.key === 'A' && !e.shiftKey) {
        console.log('A+1 pressed');
        e.preventDefault();
        
        if (isAdminLoggedIn) {
            hideAdminDashboard();
            showNotification('[] Painel oculto', 'info');
        } else {
            showAdminDashboard();
            showNotification('[] Painel administrativo exibido', 'success');
        }
    }
});

// ===== DOCK FUNCTIONALITY =====
function initializeDock() {
    dockItems.forEach((item, index) => {
        item.addEventListener('click', () => {
            handleDockClick(index);
        });
        
        // Add hover sound effect (visual feedback)
        item.addEventListener('mouseenter', () => {
            item.style.transform = 'translateY(-8px) scale(1.05)';
        });
        
        item.addEventListener('mouseleave', () => {
            item.style.transform = '';
        });
    });
}

function handleDockClick(index) {
    const dockActions = [
        () => switchSection('home'),
        () => showNotification('Files em desenvolvimento', 'info'),
        () => showNotification('Settings em desenvolvimento', 'info'),
        () => switchSection('music'),
        () => switchSection('games')
    ];
    
    if (dockActions[index]) {
        dockActions[index]();
    }
}

function updateDockActiveState(sectionName) {
    const dockSectionMap = {
        'home': 0,
        'music': 3,
        'games': 4
    };
    
    dockItems.forEach((item, index) => {
        item.style.background = '';
        if (dockSectionMap[sectionName] === index) {
            item.style.background = 'rgba(0, 255, 255, 0.1)';
        }
    });
}

// ===== CONTACT FORM =====
function initializeContactForm() {
    if (contactForm) {
        contactForm.addEventListener('submit', (e) => {
            e.preventDefault();
            handleContactSubmit();
        });
    }
}

function handleContactSubmit() {
    const formData = new FormData(contactForm);
    const name = formData.get('name') || contactForm.querySelector('input[type="text"]').value;
    const email = formData.get('email') || contactForm.querySelector('input[type="email"]').value;
    const message = formData.get('message') || contactForm.querySelector('textarea').value;
    
    // Basic validation
    if (!name || !email || !message) {
        showNotification('Por favor, preencha todos os campos', 'error');
        return;
    }
    
    // Simulate form submission
    const submitBtn = contactForm.querySelector('.submit-btn');
    submitBtn.textContent = 'ENVIANDO...';
    submitBtn.disabled = true;
    
    setTimeout(() => {
        showNotification('Mensagem enviada com sucesso!', 'success');
        contactForm.reset();
        submitBtn.textContent = 'ENVIAR';
        submitBtn.disabled = false;
    }, 2000);
}

// ===== ANIMATIONS =====
function initializeAnimations() {
    // Add scroll animations
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('fade-in');
            }
        });
    }, observerOptions);
    
    // Observe all cards and sections
    document.querySelectorAll('.music-card, .game-card, .project-card').forEach(card => {
        observer.observe(card);
    });
    
    // Add parallax effect to hero section
    initializeParallax();
    
    // Add typing effect to hero title
    initializeTypingEffect();
}

function initializeParallax() {
    const heroContent = document.querySelector('.hero-content');
    if (!heroContent) return;
    
    window.addEventListener('scroll', () => {
        const scrolled = window.pageYOffset;
        const rate = scrolled * -0.5;
        heroContent.style.transform = `translateY(${rate}px)`;
    });
}

function initializeTypingEffect() {
    const heroTitle = document.querySelector('.glow-text');
    if (!heroTitle) return;
    
    const originalText = heroTitle.textContent;
    heroTitle.textContent = '';
    
    let index = 0;
    const typeInterval = setInterval(() => {
        if (index < originalText.length) {
            heroTitle.textContent += originalText[index];
            index++;
        } else {
            clearInterval(typeInterval);
        }
    }, 150);
}

// ===== KEYBOARD SHORTCUTS =====
function initializeKeyboardShortcuts() {
    document.addEventListener('keydown', (e) => {
        // Only trigger shortcuts when not typing in inputs
        if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
        
        const sectionMap = {
            '1': 'home',
            '2': 'about',
            '3': 'music',
            '4': 'games',
            '5': 'projects',
            '6': 'contact'
        };
        
        if (sectionMap[e.key]) {
            switchSection(sectionMap[e.key]);
        }
        
        // Escape key to go home
        if (e.key === 'Escape') {
            switchSection('home');
        }
    });
}

// ===== NOTIFICATION SYSTEM =====
function showNotification(message, type = 'info') {
    // Remove existing notifications
    const existingNotification = document.querySelector('.notification');
    if (existingNotification) {
        existingNotification.remove();
    }
    
    // Create notification element
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.textContent = message;
    
    // Style the notification
    Object.assign(notification.style, {
        position: 'fixed',
        top: '20px',
        right: '20px',
        padding: '15px 25px',
        borderRadius: '10px',
        fontFamily: "'Orbitron', monospace",
        fontSize: '14px'
    });
    
    document.body.appendChild(notification);
    
    // Position notification
    notification.style.position = 'fixed';
    notification.style.top = '20px';
    notification.style.right = '20px';
    notification.style.zIndex = '10000';
    
    // Add entrance animation
    notification.style.opacity = '0';
    notification.style.transform = 'translateY(-20px)';
    
    setTimeout(() => {
        notification.style.transition = 'all 0.3s ease';
        notification.style.opacity = '1';
        notification.style.transform = 'translateY(0)';
    }, 100);
    
    // Auto remove after 3 seconds
    setTimeout(() => {
        notification.style.opacity = '0';
        notification.style.transform = 'translateY(-20px)';
        
        setTimeout(() => {
            if (notification.parentNode) {
                notification.parentNode.removeChild(notification);
            }
        }, 300);
    }, 3000);
}

// ===== SKILL ANIMATIONS =====
function animateSkillBars() {
    const skillBars = document.querySelectorAll('.skill-progress');
    
    skillBars.forEach(bar => {
        const level = bar.dataset.level || 0;
        bar.style.width = '0%';
        
        setTimeout(() => {
            bar.style.width = `${level}%`;
        }, 500);
    });
}

// Add this to the section switch
const originalSwitchSection = switchSection;
switchSection = function(sectionName) {
    originalSwitchSection(sectionName);
    
    if (sectionName === 'about') {
        setTimeout(() => {
            animateSkillBars();
        }, 300);
    }
};

// ===== EASTER EGGS =====
function initializeEasterEggs() {
    let konamiCode = [];
    const konamiPattern = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'];
    
    document.addEventListener('keydown', (e) => {
        konamiCode.push(e.key);
        konamiCode = konamiCode.slice(-10);
        
        if (konamiCode.join(',') === konamiPattern.join(',')) {
            activateEasterEgg();
        }
    });
}

function activateEasterEgg() {
    showNotification('[] KONAMI CODE ACTIVATED! []', 'success');
    
    // Add rainbow effect to the site
    document.body.style.animation = 'rainbow 3s ease-in-out';
    
    setTimeout(() => {
        document.body.style.animation = '';
    }, 3000);
}

// Initialize Easter eggs
initializeEasterEggs();

// ===== ADDITIONAL CSS ANIMATIONS =====
const additionalCSS = `
@keyframes pulse-music {
    0%, 100% { transform: scale(1); }
    50% { transform: scale(1.02); }
}

@keyframes rainbow {
    0% { filter: hue-rotate(0deg); }
    100% { filter: hue-rotate(360deg); }
}
`;

// Add additional CSS to head
const styleSheet = document.createElement('style');
styleSheet.textContent = additionalCSS;
document.head.appendChild(styleSheet);

// ===== WINDOW RESIZE HANDLER =====
window.addEventListener('resize', () => {
    // Handle responsive adjustments
    if (window.innerWidth <= 768) {
        // Mobile adjustments
        document.querySelector('.main-nav').style.position = 'relative';
    } else {
        // Desktop adjustments
        document.querySelector('.main-nav').style.position = 'fixed';
    }
});

// ===== PERFORMANCE OPTIMIZATION =====
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// Debounce scroll events for performance
const debouncedScroll = debounce(() => {
    // Scroll-based animations
}, 10);

window.addEventListener('scroll', debouncedScroll);

// ===== WALLPAPER SYSTEM =====
function initializeWallpaper() {
    // Lista de wallpapers reais
    const wallpapers = [
        { id: 'wallpaper1', src: 'assets/images/wallpapers/abstrato.jpg' },
        { id: 'wallpaper2', src: 'assets/images/wallpapers/mapa.jpg' },
        { id: 'wallpaper3', src: 'assets/images/wallpapers/ps2_bios.jpg' }
    ];
    
    // Escolhe um wallpaper aleatório
    const randomIndex = Math.floor(Math.random() * wallpapers.length);
    const selectedWallpaper = wallpapers[randomIndex];
    
    console.log(`Wallpaper selecionado: ${selectedWallpaper.src}`);
    
    // Inicializa todos os wallpapers
    wallpapers.forEach((wallpaper, index) => {
        const wallpaperElement = document.getElementById(wallpaper.id);
        
        if (!wallpaperElement) {
            console.log(`Elemento ${wallpaper.id} não encontrado`);
            return;
        }
        
        // Define o wallpaper
        wallpaperElement.src = wallpaper.src;
        
        // Mostra imediatamente o wallpaper selecionado (não espera carregar)
        if (index === randomIndex) {
            wallpaperElement.classList.remove('hidden');
            wallpaperElement.classList.add('active');
            console.log(`Wallpaper ativo imediato: ${wallpaper.src}`);
        } else {
            // Esconde os outros
            wallpaperElement.classList.remove('active');
            wallpaperElement.classList.add('hidden');
        }
        
        // Adiciona evento de carregamento (backup)
        wallpaperElement.onload = () => {
            console.log(`Wallpaper carregado: ${wallpaper.src}`);
            
            // Garante que o wallpaper selecionado está ativo
            if (index === randomIndex) {
                wallpaperElement.classList.remove('hidden');
                wallpaperElement.classList.add('active');
            }
        };
        
        // Adiciona evento de erro
        wallpaperElement.onerror = () => {
            console.log(`Falha ao carregar wallpaper: ${wallpaper.src}`);
            // Se falhar, tenta o próximo
            if (wallpapers.length > 1) {
                const nextIndex = (index + 1) % wallpapers.length;
                const nextWallpaper = wallpapers[nextIndex];
                const nextElement = document.getElementById(nextWallpaper.id);
                if (nextElement) {
                    nextElement.src = nextWallpaper.src;
                }
            }
        };
    });
    
    // Força mostrar wallpaper após 500ms (backup)
    setTimeout(() => {
        const activeElement = document.getElementById(selectedWallpaper.id);
        if (activeElement) {
            activeElement.classList.remove('hidden');
            activeElement.classList.add('active');
            console.log('Forçando wallpaper ativo');
        }
    }, 500);
    
    // Muda wallpaper aleatório a cada 30 segundos
    setInterval(() => {
        const newRandomIndex = Math.floor(Math.random() * wallpapers.length);
        const newSelectedWallpaper = wallpapers[newRandomIndex];
        
        console.log(`Mudando para wallpaper: ${newSelectedWallpaper.src}`);
        
        // Esconde todos
        wallpapers.forEach(w => {
            const element = document.getElementById(w.id);
            if (element) {
                element.classList.remove('active');
                element.classList.add('hidden');
            }
        });
        
        // Mostra o novo wallpaper
        const newWallpaperElement = document.getElementById(newSelectedWallpaper.id);
        if (newWallpaperElement) {
            newWallpaperElement.classList.remove('hidden');
            newWallpaperElement.classList.add('active');
        }
    }, 30000); // 30 segundos
    
    console.log('Sistema de wallpaper aleatório inicializado!');
}

// ===== DEBUG FUNCTION =====
window.testWallpaper = function() {
    const wallpapers = ['wallpaper1', 'wallpaper2', 'wallpaper3'];
    const sources = [
        'assets/images/wallpapers/abstrato.jpg',
        'assets/images/wallpapers/mapa.jpg',
        'assets/images/wallpapers/ps2_bios.jpg'
    ];
    
    // Esconde todos
    wallpapers.forEach(id => {
        const element = document.getElementById(id);
        if (element) {
            element.classList.remove('active');
            element.classList.add('hidden');
        }
    });
    
    // Mostra o primeiro
    const firstElement = document.getElementById('wallpaper1');
    if (firstElement) {
        firstElement.src = sources[0];
        firstElement.classList.remove('hidden');
        firstElement.classList.add('active');
        console.log('Teste: wallpaper1 forçado');
    }
};

// ===== CONSOLE Easter Egg =====
console.log('%c🚀 Welcome to my Retro-Tech Portfolio! 🚀', 'color: #00ffff; font-size: 20px; font-weight: bold; text-shadow: 0 0 10px #00ffff;');
console.log('%cBuilt with passion, nostalgia, and lots of neon blue! 💙', 'color: #00cccc; font-size: 14px;');
console.log('%cTry the Konami Code for a surprise! 😉', 'color: #33ffff; font-size: 12px;');
console.log('%cPara testar wallpapers: digite testWallpaper() no console', 'color: #ffff00; font-size: 14px;');
