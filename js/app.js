/**
 * 主应用程序
 */
class DanceApp {
    constructor() {
        this.videoPlayer = new VideoPlayer();
        this.notesManager = new NotesManager(this.videoPlayer);
        this.tutorialMode = new TutorialMode(this.videoPlayer, this.notesManager);
        
        this.videoUpload = document.getElementById('video-upload');
        this.shortcutsToggle = document.getElementById('shortcuts-toggle');
        this.shortcutsPanel = document.getElementById('shortcuts-panel');
        this.languageSelect = document.getElementById('language-select');
        
        this.init();
    }
    
    init() {
        // 初始化语言
        this.languageSelect.value = i18n.currentLang;
        this.languageSelect.addEventListener('change', (e) => this.changeLanguage(e.target.value));
        
        // 视频文件上传
        this.videoUpload.addEventListener('change', (e) => this.handleVideoUpload(e));
        
        // 快捷键提示
        this.shortcutsToggle.addEventListener('click', () => this.toggleShortcuts());
        
        // 键盘快捷键
        this.setupKeyboardShortcuts();
        
        // 初始化可调整宽度功能
        this.initResizeHandle();
        
        // 欢迎提示
        this.showWelcomeMessage();
        
        // 应用当前语言
        this.updateUILanguage();
    }
    
    /**
     * 初始化可调整宽度的分隔栏
     */
    initResizeHandle() {
        const resizeHandle = document.getElementById('resize-handle');
        const notesSection = document.querySelector('.notes-section');
        let isResizing = false;
        let startX = 0;
        let startWidth = 0;
        
        if (!resizeHandle || !notesSection) return;
        
        resizeHandle.addEventListener('mousedown', (e) => {
            isResizing = true;
            startX = e.clientX;
            startWidth = notesSection.offsetWidth;
            document.body.style.cursor = 'col-resize';
            document.body.style.userSelect = 'none';
            e.preventDefault();
        });
        
        document.addEventListener('mousemove', (e) => {
            if (!isResizing) return;
            
            const diff = startX - e.clientX;
            const newWidth = startWidth + diff;
            
            // 限制最小和最大宽度
            if (newWidth >= 300 && newWidth <= 800) {
                notesSection.style.width = `${newWidth}px`;
            }
        });
        
        document.addEventListener('mouseup', () => {
            if (isResizing) {
                isResizing = false;
                document.body.style.cursor = '';
                document.body.style.userSelect = '';
                
                // 保存宽度到localStorage
                localStorage.setItem('notes-section-width', notesSection.offsetWidth);
            }
        });
        
        // 恢复保存的宽度
        const savedWidth = localStorage.getItem('notes-section-width');
        if (savedWidth) {
            notesSection.style.width = `${savedWidth}px`;
        }
    }
    
    /**
     * 切换语言
     */
    changeLanguage(lang) {
        if (i18n.setLang(lang)) {
            this.updateUILanguage();
        }
    }
    
    /**
     * 更新UI文本
     */
    updateUILanguage() {
        // 头部
        document.getElementById('app-title').textContent = i18n.t('appTitle');
        document.getElementById('btn-select-video').textContent = i18n.t('selectVideo');
        document.getElementById('current-video-name').textContent = i18n.t('noVideoSelected');
        
        // 视频区
        document.getElementById('placeholder-text').textContent = i18n.t('clickToStart');
        document.getElementById('label-speed').textContent = i18n.t('speed');
        document.getElementById('label-font-size').textContent = i18n.t('fontSize');
        document.getElementById('label-mirror').textContent = i18n.t('mirror');
        document.getElementById('label-tutorial').textContent = i18n.t('tutorialMode');
        
        // 笔记区
        document.getElementById('notes-title').textContent = i18n.t('learningNotes');
        document.getElementById('btn-import').textContent = i18n.t('importNotes');
        document.getElementById('btn-export').textContent = i18n.t('exportNotes');
        document.getElementById('btn-screenshot').textContent = i18n.t('captureScreen');
        document.getElementById('btn-draw').textContent = i18n.t('drawBox');
        document.getElementById('btn-add-note').textContent = i18n.t('addNote');
        document.getElementById('quick-note-input').placeholder = i18n.t('notePlaceholder');
        document.getElementById('search-notes').placeholder = i18n.t('searchPlaceholder');
        document.getElementById('label-time-range').textContent = i18n.t('timeRange');
        document.getElementById('label-start-time').textContent = i18n.t('startTime') + ':';
        document.getElementById('label-end-time').textContent = i18n.t('endTime') + ':';
        document.getElementById('label-tags').textContent = '🏷️ ' + i18n.t('tags') + ':';
        document.getElementById('tag-input').placeholder = i18n.t('tagPlaceholder');
        document.getElementById('label-all-notes').textContent = i18n.t('allNotes');
        
        // 更新笔记列表的空状态
        this.notesManager.renderNotes();
    }
    
    /**
     * 处理视频文件上传
     */
    handleVideoUpload(e) {
        const file = e.target.files[0];
        if (!file) return;
        
        // 验证文件类型
        if (!file.type.startsWith('video/')) {
            alert(i18n.t('invalidVideoFile'));
            return;
        }
        
        // 如果有笔记，询问是否清除
        if (this.notesManager.notes.length > 0) {
            if (!confirm(i18n.t('switchVideoWarning'))) {
                e.target.value = ''; // 重置文件选择
                return;
            }
        }
        
        // 加载视频
        this.videoPlayer.loadVideo(file);
        
        // 自动加载该视频的笔记
        setTimeout(() => {
            this.notesManager.loadNotesFromStorage();
        }, 100);
    }
    
    /**
     * 设置键盘快捷键
     */
    setupKeyboardShortcuts() {
        document.addEventListener('keydown', (e) => {
            // 如果在输入框中，不触发快捷键
            if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') {
                return;
            }
            
            switch(e.key.toLowerCase()) {
                case ' ':
                    e.preventDefault();
                    this.videoPlayer.togglePlayPause();
                    break;
                    
                case 'm':
                    e.preventDefault();
                    const mirrorToggle = document.getElementById('mirror-toggle');
                    mirrorToggle.checked = !mirrorToggle.checked;
                    this.videoPlayer.toggleMirror(mirrorToggle.checked);
                    break;
                    
                case 'n':
                    e.preventDefault();
                    this.notesManager.focusQuickNote();
                    break;
                    
                case 'f':
                    e.preventDefault();
                    this.videoPlayer.toggleFullscreen();
                    break;
                    
                case 't':
                    e.preventDefault();
                    const tutorialToggle = document.getElementById('tutorial-mode-toggle');
                    tutorialToggle.checked = !tutorialToggle.checked;
                    this.tutorialMode.toggle(tutorialToggle.checked);
                    break;
                    
                case 's':
                    e.preventDefault();
                    this.notesManager.captureVideoScreenshot();
                    break;
                    
                case 'd':
                    e.preventDefault();
                    this.notesManager.startDrawingMode();
                    break;
                    
                case 'escape':
                    e.preventDefault();
                    this.notesManager.exitDrawingMode();
                    break;
                    
                case 'arrowleft':
                    e.preventDefault();
                    this.videoPlayer.skip(-5);
                    break;
                    
                case 'arrowright':
                    e.preventDefault();
                    this.videoPlayer.skip(5);
                    break;
                    
                case 'a':
                    e.preventDefault();
                    this.notesManager.setStartTimeByKey();
                    break;
                    
                case 'b':
                    e.preventDefault();
                    this.notesManager.setEndTimeByKey();
                    break;
                    
                case 'arrowup':
                    e.preventDefault();
                    this.adjustVolume(10);
                    break;
                    
                case 'arrowdown':
                    e.preventDefault();
                    this.adjustVolume(-10);
                    break;
                    
                case '1':
                    e.preventDefault();
                    this.setSpeed('0.25');
                    break;
                    
                case '2':
                    e.preventDefault();
                    this.setSpeed('0.5');
                    break;
                    
                case '3':
                    e.preventDefault();
                    this.setSpeed('0.75');
                    break;
                    
                case '4':
                    e.preventDefault();
                    this.setSpeed('1');
                    break;
                    
                case '5':
                    e.preventDefault();
                    this.setSpeed('1.25');
                    break;
                    
                case '6':
                    e.preventDefault();
                    this.setSpeed('1.5');
                    break;
                    
                case '7':
                    e.preventDefault();
                    this.setSpeed('2');
                    break;
                    
                case '?':
                    e.preventDefault();
                    this.toggleShortcuts();
                    break;
            }
        });
    }
    
    /**
     * 调整音量
     */
    adjustVolume(delta) {
        const volumeSlider = document.getElementById('volume-slider');
        const currentVolume = parseInt(volumeSlider.value);
        const newVolume = Math.max(0, Math.min(100, currentVolume + delta));
        volumeSlider.value = newVolume;
        this.videoPlayer.setVolume(newVolume);
    }
    
    /**
     * 设置播放速度
     */
    setSpeed(speed) {
        const speedSelect = document.getElementById('speed-select');
        speedSelect.value = speed;
        this.videoPlayer.setPlaybackRate(speed);
    }
    
    /**
     * 切换快捷键面板
     */
    toggleShortcuts() {
        const isVisible = this.shortcutsPanel.style.display === 'block';
        this.shortcutsPanel.style.display = isVisible ? 'none' : 'block';
    }
    
    /**
     * 显示欢迎消息
     */
    showWelcomeMessage() {
        console.log('%cDanceNote', 'color: #3498db; font-size: 20px; font-weight: bold;');
        console.log('%c功能特性:', 'color: #2c3e50; font-size: 14px; font-weight: bold;');
        console.log('✓ 视频变速播放 (0.25x - 2x)');
        console.log('✓ 镜像功能');
        console.log('✓ 视频全屏放大');
        console.log('✓ 快速添加笔记（自动时间戳）');
        console.log('✓ 视频截图功能（自动捕获当前画面）');
        console.log('✓ 绘制高亮框（标注重点区域）');
        console.log('✓ 教程预览模式（视频叠加显示笔记）');
        console.log('✓ 内联编辑笔记');
        console.log('✓ 笔记导入导出');
        console.log('✓ 键盘快捷键支持');
        console.log('\n按 ? 查看所有快捷键');
        console.log('按 S 截取视频画面，按 D 绘制高亮框');
        console.log('按 N 快速添加笔记，Ctrl+Enter 保存');
        console.log('按 T 开启教程模式，按 H 切换图片高亮');
    }
}

// 初始化应用
document.addEventListener('DOMContentLoaded', () => {
    console.log('🚀 开始初始化应用...');
    const app = new DanceApp();
    // 导出notesManager到全局，用于HTML内联事件
    window.notesManager = app.notesManager;
    console.log('✅ notesManager已加载到全局:', window.notesManager);
    console.log('📋 notesManager.jumpToNote:', typeof window.notesManager.jumpToNote);
    console.log('🗑️ notesManager.deleteNote:', typeof window.notesManager.deleteNote);
    
    // 测试调用
    console.log('🧪 测试notesManager是否可访问...');
    if (window.notesManager && typeof window.notesManager.jumpToNote === 'function') {
        console.log('✅ notesManager.jumpToNote 可用');
    } else {
        console.error('❌ notesManager.jumpToNote 不可用');
    }
});

