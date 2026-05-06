// ===== GLOBAL VARIABLES ===== */
let isPlaying = false;
let currentSection = 'home';
let currentTrack = 1;
// Admin variables removed
let musicPlayerEnabled = true;
let wallpaperSystemEnabled = true;
let animationsEnabled = true;
let notificationsEnabled = true;

// ===== DOM ELEMENTS ===== */
const loadingScreen = document.getElementById('loadingScreen');
const navButtons = document.querySelectorAll('.nav-btn');
const contentSections = document.querySelectorAll('.content-section');
const clockElement = document.getElementById('clock');
const dateElement = document.getElementById('date');

// ===== INITIALIZATION ===== */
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
    
    // Admin check removed
    updateSystemStats();
}

// Função para expandir imagem quando clicada
function expandImage(imgSrc, altText) {
    const modal = document.createElement('div');
    modal.className = 'image-modal';
    modal.innerHTML = `
        <div class="modal-content">
            <span class="close-btn" onclick="closeModal()">&times;</span>
            <img src="${imgSrc}" alt="${altText}" class="expanded-image">
        </div>
    `;
    
    document.body.appendChild(modal);
    modal.style.display = 'flex';
}

// Função para fechar modal
function closeModal() {
    const modal = document.querySelector('.image-modal');
    if (modal) {
        modal.remove();
    }
}

// Função para inicializar o relógio
function updateClock() {
    const now = new Date();
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    const seconds = String(now.getSeconds()).padStart(2, '0');
    
    document.getElementById('clock').textContent = `${hours}:${minutes}:${seconds}`;
    
    const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    const dateStr = now.toLocaleDateString('pt-BR', options);
    document.getElementById('date').textContent = dateStr;
}

// ===== NAVIGATION SYSTEM ===== */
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
    });
    
    const activeBtn = document.querySelector(`[data-section="${sectionName}"]`);
    if (activeBtn) activeBtn.classList.add('active');
    
    // Update content sections
    contentSections.forEach(section => {
        section.classList.remove('active');
    });
    
    const activeSection = document.querySelector(`#${sectionName}`);
    if (activeSection) activeSection.classList.add('active');
    
    currentSection = sectionName;
}

// ===== MUSIC CONTROLS ===== */
function initializeMusicControls() {
    const playButtons = document.querySelectorAll('.play-btn');
    const prevBtn = document.querySelector('.prev-btn');
    const playPauseBtn = document.querySelector('.play-pause-btn');
    const nextBtn = document.querySelector('.next-btn');
    const volumeBtn = document.querySelector('.volume-btn');
    
    // Current track state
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

// Admin functions removed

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
            <button class="remove-music-btn" onclick="removeMusic('${musicName}')">🗑️</button>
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
                showNotification(`🗑️ Música "${musicName}" removida`, 'info');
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

function updateWallpaperCount() {
    const wallpaperList = document.getElementById('wallpaperList');
    const count = wallpaperList ? wallpaperList.querySelectorAll('.wallpaper-item').length : 3;
    const countElement = document.getElementById('totalWallpapers');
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

// ===== WALLPAPER SYSTEM ===== */
function initializeWallpaper() {
    // Set first wallpaper as active
    const wallpapers = document.querySelectorAll('.wallpaper');
    if (wallpapers.length > 0) {
        wallpapers[0].classList.add('active');
    }
    
    // Auto-rotate wallpapers every 10 seconds
    setInterval(() => {
        rotateWallpaper();
    }, 10000);
}

function rotateWallpaper() {
    const wallpapers = document.querySelectorAll('.wallpaper');
    const activeWallpaper = document.querySelector('.wallpaper.active');
    
    if (wallpapers.length > 1) {
        const currentIndex = Array.from(wallpapers).indexOf(activeWallpaper);
        const nextIndex = (currentIndex + 1) % wallpapers.length;
        
        // Remove active class from current
        activeWallpaper.classList.remove('active');
        
        // Add active class to next
        wallpapers[nextIndex].classList.add('active');
    }
}

// ===== WALLPAPER MANAGEMENT ===== */
function showWallpaperUpload() {
    const uploadSection = document.getElementById('wallpaperUploadSection');
    if (uploadSection) {
        uploadSection.style.display = 'block';
        console.log('Wallpaper upload section shown');
    }
}

function hideWallpaperUpload() {
    const uploadSection = document.getElementById('wallpaperUploadSection');
    if (uploadSection) {
        uploadSection.style.display = 'none';
        console.log('Wallpaper upload section hidden');
    }
}

function handleWallpaperUpload(input) {
    const file = input.files[0];
    if (file) {
        console.log('Wallpaper file selected:', file.name);
        // Aqui você pode implementar o upload real
        // Por enquanto, apenas mostramos o nome do arquivo
        showNotification(`📁 Wallpaper "${file.name}" selecionado`, 'info');
    }
}

function uploadWallpaper() {
    const fileInput = document.getElementById('wallpaperFile');
    const file = fileInput.files[0];
    
    if (file) {
        console.log('Uploading wallpaper:', file.name);
        
        // Simulação de upload (em produção, você enviaria para o servidor)
        setTimeout(() => {
            // Adiciona o novo wallpaper à lista
            addWallpaperToList(file.name);
            hideWallpaperUpload();
            showNotification(`🖼️ Wallpaper "${file.name}" adicionado com sucesso!`, 'success');
            addSystemLog(`Wallpaper adicionado: ${file.name}`);
            updateWallpaperCount();
        }, 1000);
    } else {
        showNotification('❌ Nenhum arquivo selecionado', 'error');
    }
}

function addWallpaperToList(filename) {
    const wallpaperList = document.getElementById('wallpaperList');
    if (wallpaperList) {
        const wallpaperItem = document.createElement('div');
        wallpaperItem.className = 'wallpaper-item';
        wallpaperItem.innerHTML = `
            <img src="assets/images/wallpapers/${filename}" alt="Wallpaper" class="wallpaper-thumb">
            <div class="wallpaper-info">
                <span class="wallpaper-name">${filename}</span>
                <button class="remove-wallpaper-btn" onclick="removeWallpaper('${filename}')">🗑️</button>
            </div>
        `;
        wallpaperList.appendChild(wallpaperItem);
    }
}

function removeWallpaper(filename) {
    const wallpaperList = document.getElementById('wallpaperList');
    if (wallpaperList) {
        const items = wallpaperList.querySelectorAll('.wallpaper-item');
        items.forEach(item => {
            const nameElement = item.querySelector('.wallpaper-name');
            if (nameElement && nameElement.textContent === filename) {
                item.remove();
                showNotification(`🗑️ Wallpaper "${filename}" removido`, 'info');
                addSystemLog(`Wallpaper removido: ${filename}`);
                updateWallpaperCount();
            }
        });
    }
}

function refreshWallpaperList() {
    console.log('Refreshing wallpaper list');
    showNotification('🔄 Lista de wallpapers atualizada', 'info');
    addSystemLog('Lista de wallpapers atualizada');
}

// ===== MUSIC MANAGEMENT ===== */
function showMusicUpload() {
    const uploadSection = document.getElementById('musicUploadSection');
    if (uploadSection) {
        uploadSection.style.display = 'block';
        console.log('Music upload section shown');
    }
}

function hideMusicUpload() {
    const uploadSection = document.getElementById('musicUploadSection');
    if (uploadSection) {
        uploadSection.style.display = 'none';
        console.log('Music upload section hidden');
    }
}

function handleMusicUpload(input) {
    const file = input.files[0];
    if (file) {
        console.log('Music file selected:', file.name);
        showNotification(`[] Música "${file.name}" selecionada`, 'info');
    }
}

function handleCoverUpload(input) {
    const file = input.files[0];
    if (file) {
        const fileName = file.name;
        const fileSize = (file.size / (1024 * 1024)).toFixed(2); // Convert to MB
        
        console.log('Cover file selected:', fileName, 'Size:', fileSize + 'MB');
        
        // Validate image file
        if (!file.type.startsWith('image/')) {
            showNotification('❌ Por favor, selecione um arquivo de imagem!', 'error');
            input.value = '';
            return;
        }
        
        if (fileSize > 10) {
            showNotification('❌ Arquivo muito grande! Máximo 10MB', 'error');
            input.value = '';
            return;
        }
        
        showNotification(`🖼️ Capa selecionada: ${fileName}`, 'info');
    }
}

function handleCoverUpload(input) {
    const file = input.files[0];
    if (file) {
        const fileName = file.name;
        const fileSize = (file.size / (1024 * 1024)).toFixed(2); // Convert to MB
        
        console.log('Cover file selected:', fileName, 'Size:', fileSize + 'MB');
        
        // Validate image file
        if (!file.type.startsWith('image/')) {
            showNotification('❌ Por favor, selecione um arquivo de imagem!', 'error');
            input.value = '';
            return;
        }
        
        if (fileSize > 10) {
            showNotification('❌ Arquivo muito grande! Máximo 10MB', 'error');
            input.value = '';
            return;
        }
        
        showNotification(`🖼️ Capa selecionada: ${fileName}`, 'info');
    }
}

function uploadMusic() {
    const fileInput = document.getElementById('musicFile');
    const coverInput = document.getElementById('musicCover');
    const nameInput = document.getElementById('musicName');
    const genreInput = document.getElementById('musicGenre');
    const albumInput = document.getElementById('musicAlbum');
    const ratingSelect = document.getElementById('musicRating');
    const file = fileInput.files[0];
    const coverFile = coverInput.files[0];
    
    if (!nameInput.value || !file) {
        showNotification('❌ Preencha todos os campos obrigatórios', 'error');
        return;
    }
    
    // Upload files and save music data
    uploadMusicFile(file, nameInput.value, () => {
        let coverPath = null;
        if (coverFile) {
            uploadCoverFile(coverFile, nameInput.value, (coverUrl) => {
                coverPath = coverUrl;
                saveMusicData(nameInput.value, genreInput.value, albumInput.value, ratingSelect.value, file.name, coverPath);
            });
        } else {
            saveMusicData(nameInput.value, genreInput.value, albumInput.value, ratingSelect.value, file.name, null);
        }
    });
}

function uploadMusicFile(file, musicName, callback) {
    const reader = new FileReader();
    reader.onload = function(e) {
        // Generate safe filename
        const safeFileName = generateSafeFileName(musicName, file.name);
        
        // Create a temporary link to download the file
        const link = document.createElement('a');
        link.href = e.target.result;
        link.download = safeFileName;
        
        // Simulate saving to assets/music-files folder
        console.log(`Saving music to: assets/music-files/${safeFileName}`);
        
        // In a real server environment, you would send this file to the server
        // For now, we'll just log it and simulate the save
        showNotification(`[] Música salva: ${safeFileName}`, 'success');
        
        callback();
    };
    reader.readAsDataURL(file);
}

function saveMusicData(name, genre, album, rating, filename, coverPath) {
    // Get existing music list from localStorage
    let musicList = JSON.parse(localStorage.getItem('musicList') || '[]');
    
    // Create new music object
    const newMusic = {
        id: 'music_' + Date.now(),
        name: name,
        genre: genre,
        album: album,
        rating: rating,
        filename: filename,
        cover: coverPath,
        filePath: `assets/music-files/${generateSafeFileName(name, filename)}`,
        createdAt: new Date().toISOString()
    };
    
    // Add to list
    musicList.push(newMusic);
    
    // Save to localStorage
    localStorage.setItem('musicList', JSON.stringify(musicList));
    
    // Add to admin panel
    addMusicToListWithDetails(newMusic);
    
    // Update music page
    updateMusicPage();
    
    // Hide upload form
    hideMusicUpload();
    
    // Show success notification
    showNotification(`[] Música "${name}" adicionada com sucesso!`, 'success');
    addSystemLog(`Música adicionada: ${name} (${genre})`);
    updateMusicCount();
    
    // Clear form fields
    document.getElementById('musicName').value = '';
    document.getElementById('musicGenre').value = '';
    document.getElementById('musicAlbum').value = '';
    document.getElementById('musicRating').value = '5';
    document.getElementById('musicFile').value = '';
    document.getElementById('musicCover').value = '';
}

function updateMusicPage() {
    // Check if we're on the music page and update it
    if (window.location.pathname.includes('music.html')) {
        loadMusicToPage();
    }
}

function uploadCoverFile(file, musicName, callback) {
    const reader = new FileReader();
    reader.onload = function(e) {
        // Generate safe filename
        const safeFileName = generateSafeFileName(musicName, file.name);
        
        // Create a temporary link to download the file
        const link = document.createElement('a');
        link.href = e.target.result;
        link.download = safeFileName;
        
        // Simulate saving to assets/music-covers folder
        console.log(`Saving cover to: assets/music-covers/${safeFileName}`);
        
        // In a real server environment, you would send this file to the server
        // For now, we'll just log it and simulate the save
        showNotification(`🖼️ Capa salva: ${safeFileName}`, 'success');
        
        // Return the cover path
        const coverPath = `assets/music-covers/${safeFileName}`;
        if (callback) callback(coverPath);
    };
    reader.readAsDataURL(file);
}

function generateSafeFileName(musicName, originalFileName) {
    // Remove special characters and spaces from music name
    const safeMusicName = musicName.toLowerCase()
        .replace(/[^a-z0-9\s-]/g, '')
        .replace(/\s+/g, '-')
        .trim();
    
    // Get file extension
    const fileExtension = originalFileName.split('.').pop();
    
    // Generate unique filename with timestamp
    const timestamp = Date.now();
    const safeFileName = `${safeMusicName}-${timestamp}.${fileExtension}`;
    
    return safeFileName;
}

function addMusicToListWithDetails(musicData) {
    const musicList = document.getElementById('musicListAdmin');
    if (musicList) {
        const musicItem = document.createElement('div');
        musicItem.className = 'music-item-admin';
        
        const stars = '*'.repeat(parseInt(musicData.rating));
        const genreIcon = getGenreIcon(musicData.genre);
        
        musicItem.innerHTML = `
            <div class="music-details">
                <div class="music-main-info">
                    <span class="music-name">${musicData.name}</span>
                    <div class="music-meta">
                        <span class="music-genre">${genreIcon} ${musicData.genre}</span>
                        <span class="music-rating">${stars}</span>
                    </div>
                </div>
                <div class="music-secondary-info">
                    <span class="music-album">[] ${musicData.album}</span>
                    <span class="music-file">[] ${musicData.filename}</span>
                </div>
            </div>
            <button class="remove-music-btn" onclick="removeMusic('${musicData.name}')">[]</button>
        `;
        musicList.appendChild(musicItem);
    }
}

function getGenreIcon(genre) {
    const icons = {
        rock: '[]',
        pop: '[]',
        electronic: '[]',
        classical: '[]',
        jazz: '[]',
        hiphop: '[]',
        reggae: '[]',
        metal: '[]',
        indie: '[]'
    };
    return icons[genre] || '[]';
}

function refreshMusicList() {
    console.log('Refreshing music list');
    
    // Recarrega a lista de músicas do localStorage
    const musicList = JSON.parse(localStorage.getItem('musicList') || '[]');
    const musicListAdmin = document.getElementById('musicListAdmin');
    
    if (musicListAdmin) {
        musicListAdmin.innerHTML = '';
        musicList.forEach(music => {
            addMusicToListWithDetails(music);
        });
    }
    
    showNotification('🔄 Lista de músicas atualizada', 'info');
    addSystemLog('Lista de músicas atualizada');
}

// ===== PLAYLIST MANAGEMENT ===== */
let playlists = [];
let currentPlaylistId = null;

function showPlaylistForm() {
    const formSection = document.getElementById('playlistFormSection');
    if (formSection) {
        formSection.style.display = 'block';
        console.log('Playlist form shown');
    }
}

function hidePlaylistForm() {
    const formSection = document.getElementById('playlistFormSection');
    if (formSection) {
        formSection.style.display = 'none';
        console.log('Playlist form hidden');
    }
}

function createPlaylist() {
    const nameInput = document.getElementById('playlistName');
    const descriptionInput = document.getElementById('playlistDescription');
    
    if (!nameInput.value) {
        showNotification('❌ Preencha o nome da playlist', 'error');
        return;
    }
    
    const playlist = {
        id: Date.now().toString(),
        name: nameInput.value,
        description: descriptionInput.value,
        musicIds: [],
        createdAt: new Date().toLocaleString()
    };
    
    playlists.push(playlist);
    
    // Adiciona à lista de playlists
    addPlaylistToList(playlist);
    hidePlaylistForm();
    
    // Limpa os campos
    nameInput.value = '';
    descriptionInput.value = '';
    
    // Atualiza o select de playlists
    updatePlaylistSelect();
    
    showNotification(`📝 Playlist "${playlist.name}" criada com sucesso!`, 'success');
    addSystemLog(`Playlist criada: ${playlist.name}`);
    updatePlaylistCount();
}

function addPlaylistToList(playlist) {
    const playlistList = document.getElementById('playlistList');
    if (playlistList) {
        const playlistItem = document.createElement('div');
        playlistItem.className = 'playlist-item';
        playlistItem.innerHTML = `
            <div class="playlist-info">
                <div class="playlist-name">${playlist.name}</div>
                <div class="playlist-description">${playlist.description || 'Sem descrição'}</div>
                <div class="playlist-meta">
                    <span>[] ${playlist.createdAt}</span>
                    <span>[] ${playlist.musicIds.length} músicas</span>
                </div>
            </div>
            <div class="playlist-actions">
                <button class="edit-playlist-btn" onclick="editPlaylist('${playlist.id}')">[]</button>
                <button class="remove-playlist-btn" onclick="removePlaylist('${playlist.id}')">[]</button>
            </div>
        `;
        playlistList.appendChild(playlistItem);
    }
}

function removePlaylist(playlistId) {
    playlists = playlists.filter(p => p.id !== playlistId);
    
    // Remove da lista visual
    const playlistList = document.getElementById('playlistList');
    if (playlistList) {
        const items = playlistList.querySelectorAll('.playlist-item');
        items.forEach(item => {
            const removeBtn = item.querySelector('.remove-playlist-btn');
            if (removeBtn && removeBtn.getAttribute('onclick').includes(playlistId)) {
                item.remove();
            }
        });
    }
    
    // Atualiza o select
    updatePlaylistSelect();
    
    showNotification('🗑️ Playlist removida', 'info');
    addSystemLog('Playlist removida');
    updatePlaylistCount();
}

function updatePlaylistSelect() {
    const select = document.getElementById('targetPlaylist');
    if (select) {
        select.innerHTML = '<option value="">Selecione uma playlist...</option>';
        playlists.forEach(playlist => {
            const option = document.createElement('option');
            option.value = playlist.id;
            option.textContent = playlist.name;
            select.appendChild(option);
        });
    }
}

function loadPlaylistMusic() {
    const select = document.getElementById('targetPlaylist');
    const playlistId = select.value;
    
    if (!playlistId) {
        clearPlaylistMusic();
        return;
    }
    
    currentPlaylistId = playlistId;
    const playlist = playlists.find(p => p.id === playlistId);
    
    if (playlist) {
        // Carrega músicas da playlist
        loadCurrentPlaylistMusic(playlist.musicIds);
        
        // Carrega músicas disponíveis (exceto as que já estão na playlist)
        loadAvailableMusic(playlist.musicIds);
    }
}

function loadAvailableMusic(excludeIds = []) {
    const availableList = document.getElementById('availableMusicList');
    if (!availableList) return;
    
    availableList.innerHTML = '';
    
    // Pega todas as músicas do sistema
    const allMusic = getAllMusicFromSystem();
    
    allMusic.forEach(music => {
        if (!excludeIds.includes(music.id)) {
            const musicItem = document.createElement('div');
            musicItem.className = 'available-music-item';
            musicItem.innerHTML = `
                <div class="available-music-info">
                    <div class="available-music-name">${music.name}</div>
                    <div class="available-music-meta">${music.genre} • ${music.album}</div>
                </div>
                <button class="add-to-playlist-btn" onclick="addMusicToPlaylist('${music.id}')">➕</button>
            `;
            availableList.appendChild(musicItem);
        }
    });
}

function loadCurrentPlaylistMusic(musicIds) {
    const currentList = document.getElementById('currentPlaylistMusic');
    if (!currentList) return;
    
    currentList.innerHTML = '';
    
    const allMusic = getAllMusicFromSystem();
    
    musicIds.forEach(musicId => {
        const music = allMusic.find(m => m.id === musicId);
        if (music) {
            const musicItem = document.createElement('div');
            musicItem.className = 'current-playlist-item';
            musicItem.innerHTML = `
                <div class="current-playlist-info">
                    <div class="current-playlist-name">${music.name}</div>
                    <div class="current-playlist-meta">${music.genre} • ${music.album}</div>
                </div>
                <button class="remove-from-playlist-btn" onclick="removeMusicFromPlaylist('${musicId}')">➖</button>
            `;
            currentList.appendChild(musicItem);
        }
    });
}

function addMusicToPlaylist(musicId) {
    if (!currentPlaylistId) return;
    
    const playlist = playlists.find(p => p.id === currentPlaylistId);
    if (playlist) {
        if (!playlist.musicIds.includes(musicId)) {
            playlist.musicIds.push(musicId);
            loadPlaylistMusic();
            showNotification('➕ Música adicionada à playlist', 'success');
            addSystemLog('Música adicionada à playlist');
        } else {
            showNotification('⚠️ Música já está na playlist', 'warning');
        }
    }
}

function removeMusicFromPlaylist(musicId) {
    if (!currentPlaylistId) return;
    
    const playlist = playlists.find(p => p.id === currentPlaylistId);
    if (playlist) {
        playlist.musicIds = playlist.musicIds.filter(id => id !== musicId);
        loadPlaylistMusic();
        showNotification('➖ Música removida da playlist', 'info');
        addSystemLog('Música removida da playlist');
    }
}

function clearPlaylistMusic() {
    const availableList = document.getElementById('availableMusicList');
    const currentList = document.getElementById('currentPlaylistMusic');
    
    if (availableList) availableList.innerHTML = '';
    if (currentList) currentList.innerHTML = '';
}

function getAllMusicFromSystem() {
    // Simulação - em produção, buscaria do sistema real
    const musicList = document.getElementById('musicListAdmin');
    const musicItems = musicList ? musicList.querySelectorAll('.music-item-admin') : [];
    
    const allMusic = [];
    musicItems.forEach((item, index) => {
        const nameElement = item.querySelector('.music-name');
        if (nameElement) {
            allMusic.push({
                id: `music_${index}`,
                name: nameElement.textContent,
                genre: 'Unknown',
                album: 'Unknown'
            });
        }
    });
    
    return allMusic;
}

function refreshPlaylistList() {
    console.log('Refreshing playlist list');
    
    // Recarrega a lista de playlists do localStorage
    const playlists = JSON.parse(localStorage.getItem('playlists') || '[]');
    const playlistList = document.getElementById('playlistList');
    
    if (playlistList) {
        playlistList.innerHTML = '';
        playlists.forEach(playlist => {
            addPlaylistToList(playlist);
        });
    }
    
    showNotification('🔄 Lista de playlists atualizada', 'info');
    addSystemLog('Lista de playlists atualizada');
}

function updatePlaylistCount() {
    const countElement = document.getElementById('totalPlaylists');
    if (countElement) {
        countElement.textContent = playlists.length;
    }
}

// ===== MUSIC CONFIGURATION ===== */
function saveMusicConfig() {
    const config = {
        playerVolume: document.getElementById('playerVolume').value,
        playerAutoPlay: document.getElementById('playerAutoPlay').value,
        playerShuffle: document.getElementById('playerShuffle').value,
        playerRepeat: document.getElementById('playerRepeat').value
    };
    
    // Salva configuração no localStorage
    localStorage.setItem('musicConfig', JSON.stringify(config));
    
    // Aplica configuração ao sistema
    applyMusicConfig(config);
    
    showNotification('💾 Configuração de músicas salva com sucesso!', 'success');
    addSystemLog('Configuração de músicas atualizada');
}

// ===== MUSIC DISPLAY FUNCTIONS ===== */
function loadMusicToPage() {
    const musicGrid = document.getElementById('musicGrid');
    
    if (musicGrid) {
        // Get music list from localStorage
        const musicList = JSON.parse(localStorage.getItem('musicList') || '[]');
        
        if (musicList.length === 0) {
            musicGrid.innerHTML = '<div class="empty-state">[] Nenhuma música adicionada ainda.</div>';
            return;
        }
        
        musicGrid.innerHTML = '';
        
        // Create music cards for each music
        musicList.forEach(music => {
            const musicCard = createMusicCard(music);
            musicGrid.appendChild(musicCard);
        });
    }
}

function createMusicCard(music) {
    const card = document.createElement('div');
    card.className = 'music-card';
    
    // Use cover if available, otherwise use default
    const coverImage = music.cover || 'assets/images/default-album.jpg';
    
    card.innerHTML = `
        <div class="music-cover">
            <img src="${coverImage}" alt="${music.name}" onerror="this.src='assets/images/default-album.jpg'">
            <div class="music-overlay">
                <button class="play-btn" onclick="playMusic('${music.id}')">></button>
            </div>
        </div>
        <div class="music-info">
            <h3 class="music-title">${music.name}</h3>
            <p class="music-artist">Artista desconhecido</p>
            <div class="music-meta">
                <span class="music-genre">${music.genre}</span>
                <span class="music-rating">${'*'.repeat(music.rating || 5)}</span>
            </div>
            ${music.album ? `<p class="music-album">[] ${music.album}</p>` : ''}
        </div>
    `;
    return card;
}

function playMusic(musicId) {
    const musicList = JSON.parse(localStorage.getItem('musicList') || '[]');
    const music = musicList.find(m => m.id === musicId);
    
    if (music) {
        showNotification(`[] Tocando: ${music.name}`, 'info');
        addSystemLog(`Música tocando: ${music.name}`);
        // Here you would implement actual audio playback using music.filePath
        console.log(`Would play: ${music.filePath}`);
    }
}

function resetMusicConfig() {
    const defaultConfig = {
        playerVolume: 70,
        playerAutoPlay: 'disabled',
        playerShuffle: 'disabled',
        playerRepeat: 'none'
    };
    
    // Reseta campos do formulário
    document.getElementById('playerVolume').value = defaultConfig.playerVolume;
    document.getElementById('volumeValue').textContent = defaultConfig.playerVolume + '%';
    document.getElementById('playerAutoPlay').value = defaultConfig.playerAutoPlay;
    document.getElementById('playerShuffle').value = defaultConfig.playerShuffle;
    document.getElementById('playerRepeat').value = defaultConfig.playerRepeat;
    
    // Salva configuração padrão
    localStorage.setItem('musicConfig', JSON.stringify(defaultConfig));
    
    // Aplica configuração padrão
    applyMusicConfig(defaultConfig);
    
    showNotification('🔄 Configuração restaurada para o padrão!', 'info');
    addSystemLog('Configuração de músicas restaurada para o padrão');
}

function applyMusicConfig(config) {
    // Aplica configurações ao player (implementação futura)
    console.log('Aplicando configuração de músicas:', config);
    
    // Atualiza playlist padrão no select
    const defaultPlaylistSelect = document.getElementById('defaultPlaylist');
    if (defaultPlaylistSelect && playlists.length > 0) {
        // Limpa opções existentes
        defaultPlaylistSelect.innerHTML = '<option value="">NENHUMA</option>';
        
        // Adiciona playlists disponíveis
        playlists.forEach(playlist => {
            const option = document.createElement('option');
            option.value = playlist.id;
            option.textContent = playlist.name;
            defaultPlaylistSelect.appendChild(option);
        });
        
        // Seleciona playlist padrão
        if (config.defaultPlaylist) {
            defaultPlaylistSelect.value = config.defaultPlaylist;
        }
    }
}

function loadMusicConfig() {
    const savedConfig = localStorage.getItem('musicConfig');
    if (savedConfig) {
        const config = JSON.parse(savedConfig);
        
        // Carrega valores nos campos
        document.getElementById('playerVolume').value = config.playerVolume || 70;
        document.getElementById('volumeValue').textContent = (config.playerVolume || 70) + '%';
        document.getElementById('playerAutoPlay').value = config.playerAutoPlay || 'disabled';
        document.getElementById('playerShuffle').value = config.playerShuffle || 'disabled';
        document.getElementById('playerRepeat').value = config.playerRepeat || 'none';
        
        // Aplica configuração
        applyMusicConfig(config);
    }
}


// Atualiza valor do volume em tempo real
document.addEventListener('DOMContentLoaded', () => {
    const volumeSlider = document.getElementById('playerVolume');
    const volumeValue = document.getElementById('volumeValue');
    
    if (volumeSlider && volumeValue) {
        volumeSlider.addEventListener('input', (e) => {
            volumeValue.textContent = e.target.value + '%';
        });
    }
    
    // Carrega configuração salvo
    loadMusicConfig();
    
    // Carrega músicas na página music.html
    if (window.location.pathname.includes('music.html')) {
        loadMusicToPage();
    }
    
    // Inicializa menus padrão
    initializeDefaultMenus();
});

function initializeDefaultMenus() {
    const defaultMenus = [
        {
            id: 'menu_1',
            icon: '[]',
            name: 'JOGOS',
            file: 'games.html',
            description: 'Gerenciar jogos favoritos',
            status: 'ATIVO',
            createdAt: new Date().toLocaleString()
        },
        {
            id: 'menu_2',
            icon: '[]',
            name: 'ANIMES',
            file: 'animes.html',
            description: 'Gerenciar animes favoritos',
            status: 'ATIVO',
            createdAt: new Date().toLocaleString()
        },
        {
            id: 'menu_3',
            icon: '[]',
            name: 'PROJETOS',
            file: 'projects.html',
            description: 'Gerenciar projetos e experiências',
            status: 'ATIVO',
            createdAt: new Date().toLocaleString()
        }
    ];
    
    defaultMenus.forEach(menu => {
        menus.push(menu);
        addMenuToList(menu);
    });
}

// ===== WALLPAPER SYSTEM ===== */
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
        
        console.log(`Inicializando wallpaper: ${wallpaper.src}`);
        
        // Define o wallpaper imediatamente
        wallpaperElement.src = wallpaper.src;
        wallpaperElement.style.opacity = '0.8';
        wallpaperElement.style.display = 'block';
        wallpaperElement.style.visibility = 'visible';
        
        // Adiciona evento de carregamento
        wallpaperElement.onload = () => {
            console.log(`Wallpaper carregado: ${wallpaper.src}`);
            
            // Esconde todos os wallpapers primeiro
            wallpapers.forEach(w => {
                const element = document.getElementById(w.id);
                if (element) {
                    element.classList.add('hidden');
                    element.classList.remove('active');
                }
            });
            
            // Mostra apenas o wallpaper selecionado
            if (index === randomIndex) {
                wallpaperElement.classList.remove('hidden');
                wallpaperElement.classList.add('active');
                console.log(`Wallpaper ativo: ${wallpaper.src}`);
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
        
        // Força o wallpaper a aparecer após 1 segundo (backup)
        setTimeout(() => {
            wallpaperElement.style.opacity = '0.8';
            wallpaperElement.style.display = 'block';
            wallpaperElement.style.visibility = 'visible';
        }, 1000);
    });
    
    // Muda wallpaper aleatório a cada 30 segundos
    setInterval(() => {
        const newRandomIndex = Math.floor(Math.random() * wallpapers.length);
        const newSelectedWallpaper = wallpapers[newRandomIndex];
        
        console.log(`Mudando para wallpaper: ${newSelectedWallpaper.src}`);
        
        // Esconde todos
        wallpapers.forEach(w => {
            const element = document.getElementById(w.id);
            if (element) {
                element.classList.add('hidden');
                element.classList.remove('active');
            }
        });
        
        // Mostra o novo wallpaper
        const newWallpaperElement = document.getElementById(newSelectedWallpaper.id);
        if (newWallpaperElement) {
            newWallpaperElement.classList.remove('hidden');
            newWallpaperElement.classList.add('active');
        }
    }, 30000); // 30 segundos
    
    console.log('Sistema de wallpaper aleatório inicializado com sucesso!');
}

// ===== NOTIFICATION SYSTEM ===== */
function showNotification(message, type = 'info') {
    console.log(`Notification: ${message} (${type})`);
    
    // Remove any existing notifications first
    const existingNotifications = document.querySelectorAll('.notification');
    existingNotifications.forEach(notif => {
        if (notif.parentNode) {
            notif.parentNode.removeChild(notif);
        }
    });
    
    const notification = document.createElement('div');
    notification.className = 'notification';
    notification.innerHTML = `
        <div class="notification-content">
            <span class="notification-icon">${type === 'success' ? '✅' : 'ℹ️'}</span>
            <span class="notification-text">${message}</span>
        </div>
    `;
    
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
