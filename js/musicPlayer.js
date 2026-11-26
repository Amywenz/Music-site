// 音乐播放器模块 - 实现音频播放和控制功能

class MusicPlayer {
    constructor() {
        this.audio = new Audio();
        this.currentMusic = null;
        this.isPlaying = false;
        this.volume = 0.7;
        this.progress = 0;
        this.duration = 0;
        this.playlist = [];
        this.currentIndex = -1;
        
        this.initializePlayer();
        this.bindEvents();
        this.loadPreferences();
    }

    initializePlayer() {
        // 创建播放器UI元素
        this.createPlayerUI();
        
        // 设置音频属性
        this.audio.volume = this.volume;
        this.audio.preload = 'metadata';
    }

    createPlayerUI() {
        // 检查是否已存在播放器UI
        if (document.getElementById('music-player')) return;

        const playerHTML = `
            <div id="music-player" class="music-player" role="region" aria-label="音乐播放器">
                <div class="player-controls">
                    <button class="control-btn prev-btn" aria-label="上一首">
                        <i class="iconfont icon-prev"></i>
                    </button>
                    <button class="control-btn play-btn" aria-label="播放">
                        <i class="iconfont icon-play"></i>
                    </button>
                    <button class="control-btn next-btn" aria-label="下一首">
                        <i class="iconfont icon-next"></i>
                    </button>
                </div>
                
                <div class="player-info">
                    <div class="music-cover">
                        <img src="" alt="专辑封面" class="cover-image">
                    </div>
                    <div class="music-details">
                        <div class="music-title">选择音乐开始播放</div>
                        <div class="music-artist"></div>
                    </div>
                </div>
                
                <div class="player-progress">
                    <div class="progress-bar" role="slider" aria-label="播放进度" 
                         aria-valuemin="0" aria-valuemax="100" aria-valuenow="0">
                        <div class="progress-filled"></div>
                        <input type="range" class="progress-input" min="0" max="100" value="0">
                    </div>
                    <div class="time-display">
                        <span class="current-time">0:00</span>
                        <span class="duration-time">0:00</span>
                    </div>
                </div>
                
                <div class="player-volume">
                    <button class="volume-btn" aria-label="静音">
                        <i class="iconfont icon-volume"></i>
                    </button>
                    <div class="volume-control">
                        <input type="range" class="volume-slider" min="0" max="100" value="70">
                    </div>
                </div>
            </div>
        `;

        document.body.insertAdjacentHTML('beforeend', playerHTML);

        // 标记页面存在播放器，用于给 body 预留底部空间，避免遮挡页脚
        document.body.classList.add('has-player');
        
        // 缓存DOM元素
        this.cacheDOMElements();
    }

    cacheDOMElements() {
        this.playerElement = document.getElementById('music-player');
        this.playBtn = this.playerElement.querySelector('.play-btn');
        this.prevBtn = this.playerElement.querySelector('.prev-btn');
        this.nextBtn = this.playerElement.querySelector('.next-btn');
        this.volumeBtn = this.playerElement.querySelector('.volume-btn');
        this.volumeSlider = this.playerElement.querySelector('.volume-slider');
        this.progressInput = this.playerElement.querySelector('.progress-input');
        this.progressFilled = this.playerElement.querySelector('.progress-filled');
        this.musicTitle = this.playerElement.querySelector('.music-title');
        this.musicArtist = this.playerElement.querySelector('.music-artist');
        this.coverImage = this.playerElement.querySelector('.cover-image');
        this.currentTimeEl = this.playerElement.querySelector('.current-time');
        this.durationTimeEl = this.playerElement.querySelector('.duration-time');
    }

    bindEvents() {
        // 音频事件
        this.audio.addEventListener('loadedmetadata', () => {
            this.duration = this.audio.duration;
            this.updateDurationDisplay();
        });

        this.audio.addEventListener('timeupdate', () => {
            this.updateProgress();
        });

        this.audio.addEventListener('ended', () => {
            this.handleSongEnd();
        });

        this.audio.addEventListener('error', (e) => {
            this.handleAudioError(e);
        });

        // 控制按钮事件
        this.playBtn.addEventListener('click', () => this.togglePlay());
        this.prevBtn.addEventListener('click', () => this.previous());
        this.nextBtn.addEventListener('click', () => this.next());
        
        // 进度控制
        this.progressInput.addEventListener('input', (e) => {
            this.seekTo(e.target.value);
        });

        // 音量控制
        this.volumeSlider.addEventListener('input', (e) => {
            this.setVolume(e.target.value / 100);
        });

        this.volumeBtn.addEventListener('click', () => {
            this.toggleMute();
        });

        // 键盘快捷键
        document.addEventListener('keydown', (e) => this.handleKeyboard(e));
    }

    playMusic(musicData, playlist = null) {
        if (playlist) {
            this.playlist = playlist;
            this.currentIndex = playlist.findIndex(m => m.id === musicData.id);
        }

        this.currentMusic = musicData;
        
        try {
            // 模拟音频源 - 在实际应用中这里应该是真实的音频URL
            this.audio.src = this.getAudioSource(musicData);
            this.updatePlayerUI();
            
            this.audio.play().then(() => {
                this.isPlaying = true;
                this.updatePlayButton();
            }).catch(error => {
                console.error('播放失败:', error);
                this.showError('播放失败，请检查音频文件');
            });
            
        } catch (error) {
            console.error('设置音频源失败:', error);
            this.showError('无法加载音频文件');
        }
    }

    getAudioSource(musicData) {
        // 使用项目内置的试听音频（audio/ 目录，按曲目 id 命名）
        // 若换成真实曲库，只需把这里替换成后端返回的音频地址
        return `audio/${musicData.id}.wav`;
    }

    togglePlay() {
        if (!this.currentMusic) return;

        if (this.isPlaying) {
            this.pause();
        } else {
            this.play();
        }
    }

    play() {
        if (!this.currentMusic) return;

        this.audio.play().then(() => {
            this.isPlaying = true;
            this.updatePlayButton();
        }).catch(error => {
            console.error('播放失败:', error);
        });
    }

    pause() {
        this.audio.pause();
        this.isPlaying = false;
        this.updatePlayButton();
    }

    previous() {
        if (this.playlist.length === 0) return;

        this.currentIndex = (this.currentIndex - 1 + this.playlist.length) % this.playlist.length;
        this.playMusic(this.playlist[this.currentIndex], this.playlist);
    }

    next() {
        if (this.playlist.length === 0) return;

        this.currentIndex = (this.currentIndex + 1) % this.playlist.length;
        this.playMusic(this.playlist[this.currentIndex], this.playlist);
    }

    seekTo(percentage) {
        if (!this.duration) return;

        const time = (percentage / 100) * this.duration;
        this.audio.currentTime = time;
        this.progress = percentage;
        this.updateProgressDisplay();
    }

    setVolume(volume) {
        this.volume = Math.max(0, Math.min(1, volume));
        this.audio.volume = this.volume;
        this.updateVolumeDisplay();
        
        // 保存音量设置
        this.savePreferences();
    }

    toggleMute() {
        this.audio.muted = !this.audio.muted;
        this.updateVolumeButton();
    }

    updateProgress() {
        if (!this.duration) return;

        this.progress = (this.audio.currentTime / this.duration) * 100;
        this.updateProgressDisplay();
    }

    updateProgressDisplay() {
        this.progressInput.value = this.progress;
        this.progressFilled.style.width = `${this.progress}%`;
        this.currentTimeEl.textContent = utils.formatTime(this.audio.currentTime);
    }

    updateDurationDisplay() {
        this.durationTimeEl.textContent = utils.formatTime(this.duration);
    }

    updatePlayButton() {
        const icon = this.playBtn.querySelector('i');
        if (this.isPlaying) {
            icon.className = 'iconfont icon-pause';
            this.playBtn.setAttribute('aria-label', '暂停');
        } else {
            icon.className = 'iconfont icon-play';
            this.playBtn.setAttribute('aria-label', '播放');
        }
    }

    updateVolumeDisplay() {
        this.volumeSlider.value = this.volume * 100;
        
        const icon = this.volumeBtn.querySelector('i');
        if (this.volume === 0 || this.audio.muted) {
            icon.className = 'iconfont icon-volume-mute';
        } else if (this.volume < 0.5) {
            icon.className = 'iconfont icon-volume-low';
        } else {
            icon.className = 'iconfont icon-volume';
        }
    }

    updateVolumeButton() {
        const icon = this.volumeBtn.querySelector('i');
        if (this.audio.muted) {
            icon.className = 'iconfont icon-volume-mute';
        } else {
            this.updateVolumeDisplay();
        }
    }

    updatePlayerUI() {
        if (!this.currentMusic) return;

        this.musicTitle.textContent = this.currentMusic.title;
        this.musicArtist.textContent = this.currentMusic.artist;
        this.coverImage.src = this.currentMusic.image;
        this.coverImage.alt = `${this.currentMusic.title} - ${this.currentMusic.artist}`;
        
        // 更新ARIA标签
        this.playerElement.setAttribute('aria-label', 
            `正在播放: ${this.currentMusic.title} - ${this.currentMusic.artist}`);
    }

    handleSongEnd() {
        if (this.playlist.length > 0) {
            this.next();
        } else {
            this.isPlaying = false;
            this.updatePlayButton();
        }
    }

    handleAudioError(error) {
        console.error('音频错误:', error);
        this.showError('音频播放错误，请尝试其他音乐');
        
        if (this.playlist.length > 0) {
            setTimeout(() => this.next(), 2000);
        }
    }

    handleKeyboard(e) {
        // 只在播放器可见时响应键盘事件
        if (!this.playerElement || this.playerElement.style.display === 'none') return;

        // 正在输入框里打字时不要抢占空格/方向键
        const tagName = e.target.tagName;
        if (tagName === 'INPUT' || tagName === 'TEXTAREA' || e.target.isContentEditable) return;

        switch (e.key) {
            case ' ':
                e.preventDefault();
                this.togglePlay();
                break;
            case 'ArrowLeft':
                e.preventDefault();
                this.seekTo(Math.max(0, this.progress - 5));
                break;
            case 'ArrowRight':
                e.preventDefault();
                this.seekTo(Math.min(100, this.progress + 5));
                break;
            case 'm':
            case 'M':
                e.preventDefault();
                this.toggleMute();
                break;
        }
    }

    showError(message) {
        // 可以在这里添加错误提示UI
        console.error('播放器错误:', message);
    }

    loadPreferences() {
        const preferences = utils.storage.get('musicPlayerPreferences');
        if (preferences) {
            this.volume = preferences.volume || 0.7;
            this.audio.volume = this.volume;
            this.updateVolumeDisplay();
        }
    }

    savePreferences() {
        const preferences = {
            volume: this.volume,
            lastPlayed: this.currentMusic ? this.currentMusic.id : null
        };
        utils.storage.set('musicPlayerPreferences', preferences);
    }

    // 公共方法
    setPlaylist(playlist) {
        this.playlist = playlist;
    }

    getCurrentMusic() {
        return this.currentMusic;
    }

    getPlaybackState() {
        return {
            isPlaying: this.isPlaying,
            currentTime: this.audio.currentTime,
            duration: this.duration,
            volume: this.volume,
            currentMusic: this.currentMusic
        };
    }
}

// 初始化音乐播放器
document.addEventListener('DOMContentLoaded', () => {
    window.musicPlayer = new MusicPlayer();
});