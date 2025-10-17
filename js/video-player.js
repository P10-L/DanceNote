/**
 * 视频播放器控制模块
 */
class VideoPlayer {
    constructor() {
        this.video = document.getElementById('video-player');
        this.videoSource = document.getElementById('video-source');
        this.videoContainer = document.getElementById('video-container');
        this.videoPlaceholder = document.getElementById('video-placeholder');
        this.playPauseBtn = document.getElementById('play-pause-btn');
        this.progressBar = document.getElementById('progress-bar');
        this.progressFilled = document.getElementById('progress-filled');
        this.currentTimeDisplay = document.getElementById('current-time');
        this.durationDisplay = document.getElementById('duration');
        this.speedSelect = document.getElementById('speed-select');
        this.customSpeedInput = document.getElementById('custom-speed-input');
        this.mirrorToggle = document.getElementById('mirror-toggle');
        this.volumeBtn = document.getElementById('volume-btn');
        this.volumeSlider = document.getElementById('volume-slider');
        this.fullscreenBtn = document.getElementById('fullscreen-btn');
        
        this.videoLoaded = false;
        this.currentVideoName = '';
        
        this.init();
    }
    
    init() {
        // 播放/暂停按钮
        this.playPauseBtn.addEventListener('click', () => this.togglePlayPause());
        
        // 进度条
        this.progressBar.addEventListener('click', (e) => this.seek(e));
        this.video.addEventListener('timeupdate', () => this.updateProgress());
        this.video.addEventListener('loadedmetadata', () => this.onVideoLoaded());
        
        // 速度控制
        this.speedSelect.addEventListener('change', (e) => {
            if (e.target.value === 'custom') {
                this.customSpeedInput.style.display = 'inline-block';
                this.customSpeedInput.focus();
            } else {
                this.customSpeedInput.style.display = 'none';
                this.setPlaybackRate(e.target.value);
            }
        });
        
        // 自定义速度输入
        this.customSpeedInput.addEventListener('input', (e) => {
            let speed = parseFloat(e.target.value);
            if (speed >= 0.1 && speed <= 5) {
                this.setPlaybackRate(speed);
            }
        });
        
        this.customSpeedInput.addEventListener('blur', () => {
            let speed = parseFloat(this.customSpeedInput.value);
            if (isNaN(speed) || speed < 0.1 || speed > 5) {
                this.customSpeedInput.value = this.video.playbackRate;
            }
        });
        
        // 镜像控制
        this.mirrorToggle.addEventListener('change', (e) => this.toggleMirror(e.target.checked));
        
        // 音量控制
        this.volumeSlider.addEventListener('input', (e) => this.setVolume(e.target.value));
        this.volumeBtn.addEventListener('click', () => this.toggleMute());
        
        // 全屏控制
        this.fullscreenBtn.addEventListener('click', () => this.toggleFullscreen());
        
        // 视频结束事件
        this.video.addEventListener('ended', () => this.onVideoEnded());
    }
    
    /**
     * 加载视频文件
     */
    loadVideo(file) {
        if (!file) return;
        
        const url = URL.createObjectURL(file);
        this.videoSource.src = url;
        this.video.load();
        
        this.currentVideoName = file.name;
        this.videoLoaded = true;
        
        // 隐藏占位符
        this.videoPlaceholder.style.display = 'none';
        
        // 更新显示的视频名称
        document.getElementById('current-video-name').textContent = file.name;
    }
    
    /**
     * 视频加载完成
     */
    onVideoLoaded() {
        this.durationDisplay.textContent = this.formatTime(this.video.duration);
        this.video.volume = this.volumeSlider.value / 100;
    }
    
    /**
     * 播放/暂停切换
     */
    togglePlayPause() {
        if (!this.videoLoaded) return;
        
        if (this.video.paused) {
            this.video.play();
            this.updatePlayPauseButton(true);
        } else {
            this.video.pause();
            this.updatePlayPauseButton(false);
        }
    }
    
    /**
     * 更新播放/暂停按钮图标
     */
    updatePlayPauseButton(isPlaying) {
        const playIcon = this.playPauseBtn.querySelector('.icon-play');
        const pauseIcon = this.playPauseBtn.querySelector('.icon-pause');
        
        if (isPlaying) {
            playIcon.style.display = 'none';
            pauseIcon.style.display = 'block';
        } else {
            playIcon.style.display = 'block';
            pauseIcon.style.display = 'none';
        }
    }
    
    /**
     * 更新进度条
     */
    updateProgress() {
        const percent = (this.video.currentTime / this.video.duration) * 100;
        this.progressFilled.style.width = percent + '%';
        this.currentTimeDisplay.textContent = this.formatTime(this.video.currentTime);
    }
    
    /**
     * 进度条拖拽
     */
    seek(e) {
        if (!this.videoLoaded) return;
        
        const rect = this.progressBar.getBoundingClientRect();
        const percent = (e.clientX - rect.left) / rect.width;
        this.video.currentTime = percent * this.video.duration;
    }
    
    /**
     * 设置播放速度
     */
    setPlaybackRate(rate) {
        if (!this.videoLoaded) return;
        this.video.playbackRate = parseFloat(rate);
    }
    
    /**
     * 切换镜像
     */
    toggleMirror(isMirrored) {
        if (isMirrored) {
            this.videoContainer.classList.add('mirrored');
        } else {
            this.videoContainer.classList.remove('mirrored');
        }
    }
    
    /**
     * 设置音量
     */
    setVolume(value) {
        if (!this.videoLoaded) return;
        this.video.volume = value / 100;
    }
    
    /**
     * 静音切换
     */
    toggleMute() {
        if (!this.videoLoaded) return;
        this.video.muted = !this.video.muted;
        
        if (this.video.muted) {
            this.volumeSlider.value = 0;
        } else {
            this.volumeSlider.value = this.video.volume * 100;
        }
    }
    
    /**
     * 视频播放结束
     */
    onVideoEnded() {
        this.updatePlayPauseButton(false);
    }
    
    /**
     * 切换全屏
     */
    toggleFullscreen() {
        if (!this.videoLoaded) return;
        
        if (!document.fullscreenElement) {
            if (this.videoContainer.requestFullscreen) {
                this.videoContainer.requestFullscreen();
            } else if (this.videoContainer.webkitRequestFullscreen) {
                this.videoContainer.webkitRequestFullscreen();
            } else if (this.videoContainer.mozRequestFullScreen) {
                this.videoContainer.mozRequestFullScreen();
            } else if (this.videoContainer.msRequestFullscreen) {
                this.videoContainer.msRequestFullscreen();
            }
        } else {
            if (document.exitFullscreen) {
                document.exitFullscreen();
            } else if (document.webkitExitFullscreen) {
                document.webkitExitFullscreen();
            } else if (document.mozCancelFullScreen) {
                document.mozCancelFullScreen();
            } else if (document.msExitFullscreen) {
                document.msExitFullscreen();
            }
        }
    }
    
    /**
     * 获取当前播放时间
     */
    getCurrentTime() {
        return this.video.currentTime;
    }
    
    /**
     * 跳转到指定时间
     */
    seekTo(time) {
        if (!this.videoLoaded) return;
        this.video.currentTime = time;
    }
    
    /**
     * 快进/快退
     */
    skip(seconds) {
        if (!this.videoLoaded) return;
        this.video.currentTime = Math.max(0, Math.min(this.video.duration, this.video.currentTime + seconds));
    }
    
    /**
     * 格式化时间显示 (秒 -> MM:SS:FF)
     * FF = 帧数，假设30fps
     */
    formatTime(seconds) {
        if (isNaN(seconds)) return '00:00:00';
        
        const minutes = Math.floor(seconds / 60);
        const secs = Math.floor(seconds % 60);
        const frames = Math.floor((seconds % 1) * 30); // 假设30fps
        return `${String(minutes).padStart(2, '0')}:${String(secs).padStart(2, '0')}:${String(frames).padStart(2, '0')}`;
    }
    
    /**
     * 获取当前视频名称
     */
    getVideoName() {
        return this.currentVideoName;
    }
    
    /**
     * 检查视频是否已加载
     */
    isVideoLoaded() {
        return this.videoLoaded;
    }
    
    /**
     * 获取视频时长
     */
    getDuration() {
        return this.video.duration;
    }
}

