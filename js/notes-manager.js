/**
 * 笔记管理模块 - 支持内联编辑
 */
class NotesManager {
    constructor(videoPlayer) {
        this.videoPlayer = videoPlayer;
        this.notes = [];
        this.editingNoteId = null;
        this.expandedNoteIds = new Set(); // 记录展开的笔记ID
        this.searchQuery = '';
        this.currentTags = []; // 当前添加的标签
        this.selectedTagFilter = 'all'; // 当前选中的标签筛选器
        this.allTags = new Set(); // 所有使用过的标签
        this.currentNoteColor = 'blue'; // 当前选中的笔记颜色
        this.selectedColorFilter = 'all'; // 当前选中的颜色筛选器
        this.currentImage = null; // 当前待添加的图片
        this.currentHighlightBoxes = []; // 当前的高亮框
        this.currentDrawColor = '#FFD700'; // 当前绘制颜色（默认金色）
        this.isDrawingMode = false; // 是否处于绘制模式
        this.isLooping = false; // 是否正在循环播放
        this.loopingNoteId = null; // 当前循环播放的笔记ID
        this.loopInterval = null; // 循环检查间隔
        this.editingTimeNoteId = null; // 当前正在编辑时间的笔记ID
        
        // 视频控制区循环播放
        this.videoLoopStart = null;
        this.videoLoopEnd = null;
        
        // DOM 元素
        this.notesList = document.getElementById('notes-list');
        this.quickNoteInput = document.getElementById('quick-note-input');
        this.quickNoteTime = document.getElementById('quick-note-time');
        this.addNoteBtn = document.getElementById('add-note-btn');
        this.captureScreenshotBtn = document.getElementById('capture-screenshot-btn');
        this.drawHighlightBtn = document.getElementById('draw-highlight-btn');
        this.imagePreview = document.getElementById('image-preview');
        this.imagePreviewContainer = document.getElementById('image-preview-container');
        this.removeImageBtn = document.getElementById('remove-image-btn');
        this.searchInput = document.getElementById('search-notes');
        this.exportBtn = document.getElementById('export-notes-btn');
        this.importBtn = document.getElementById('import-notes-btn');
        this.importFile = document.getElementById('import-file');
        
        // 筛选器折叠功能
        this.toggleFiltersBtn = document.getElementById('toggle-filters-btn');
        this.filtersContainer = document.getElementById('filters-container');
        this.filtersVisible = true;
        
        // 添加笔记区折叠功能
        this.toggleQuickAddBtn = document.getElementById('toggle-quick-add-btn');
        this.quickNoteAddContainer = document.getElementById('quick-note-add');
        this.quickAddVisible = true;
        
        // 停止循环播放按钮
        this.stopLoopBtn = document.getElementById('stop-loop-btn');
        
        // 时间片段相关
        this.timeRangeToggle = document.getElementById('time-range-toggle');
        this.timeInputs = document.getElementById('time-inputs');
        this.startTime = document.getElementById('start-time');
        this.endTime = document.getElementById('end-time');
        this.setStartTimeBtn = document.getElementById('set-start-time-btn');
        this.setEndTimeBtn = document.getElementById('set-end-time-btn');
        this.isTimeRangeMode = false;
        
        // 标签相关
        this.tagInput = document.getElementById('tag-input');
        this.suggestedTagsContainer = document.getElementById('suggested-tags');
        this.tagFilterList = document.getElementById('tag-filter-list');
        this.showAllBtn = document.getElementById('show-all-btn');
        
        // 笔记区时间跳转（已移除，保留兼容性）
        this.notesJumpTimeInput = document.getElementById('notes-jump-time-input');
        this.notesJumpBtn = document.getElementById('notes-jump-btn');
        
        // Canvas绘制相关
        this.drawingCanvas = document.getElementById('drawing-canvas');
        this.drawingCtx = this.drawingCanvas.getContext('2d');
        this.isDrawing = false;
        this.startX = 0;
        this.startY = 0;
        this.selectedBoxIndex = -1; // 当前选中的框索引
        this.isDragging = false; // 是否正在拖动
        this.dragOffsetX = 0;
        this.dragOffsetY = 0;
        
        this.init();
    }
    
    init() {
        // 添加笔记按钮
        this.addNoteBtn.addEventListener('click', () => this.addQuickNote());
        
        // 快捷键 Ctrl+Enter 保存笔记
        this.quickNoteInput.addEventListener('keydown', (e) => {
            if (e.ctrlKey && e.key === 'Enter') {
                e.preventDefault();
                this.addQuickNote();
            }
        });
        
        // 截图和绘制功能
        this.captureScreenshotBtn.addEventListener('click', () => this.captureVideoScreenshot());
        this.drawHighlightBtn.addEventListener('click', () => this.startDrawingMode());
        this.removeImageBtn.addEventListener('click', () => this.removeImage());
        
        // Canvas绘制事件
        this.setupDrawingEvents();
        // 颜色切换快捷键（绘制模式下按 C 切换颜色）
        document.addEventListener('keydown', (e) => {
            if (this.isDrawingMode && e.key.toLowerCase() === 'c') {
                e.preventDefault();
                this.cycleDrawColor();
            }
        });
        
        // 搜索功能
        this.searchInput.addEventListener('input', (e) => this.handleSearch(e.target.value));
        
        // 导入导出
        this.exportBtn.addEventListener('click', () => this.exportNotes());
        this.importBtn.addEventListener('click', () => this.importFile.click());
        this.importFile.addEventListener('change', (e) => this.importNotes(e));
        
        // 时间片段功能
        this.timeRangeToggle.addEventListener('change', (e) => this.toggleTimeRangeMode(e.target.checked));
        this.setStartTimeBtn.addEventListener('click', () => this.setStartTime());
        this.setEndTimeBtn.addEventListener('click', () => this.setEndTime());
        
        // 标签事件
        this.tagInput.addEventListener('input', () => this.handleTagInput());
        this.tagInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                e.preventDefault();
                this.addTagFromInput();
            }
        });
        this.showAllBtn.addEventListener('click', () => this.filterByTag('all'));
        
        // 笔记区时间跳转事件（如果元素存在）
        if (this.notesJumpBtn) {
            this.notesJumpBtn.addEventListener('click', () => this.jumpToCustomTime());
        }
        if (this.notesJumpTimeInput) {
            this.notesJumpTimeInput.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') {
                    e.preventDefault();
                    this.jumpToCustomTime();
                }
            });
        }
        
        // 颜色选择事件
        document.querySelectorAll('.color-option').forEach(btn => {
            btn.addEventListener('click', () => this.selectNoteColor(btn.dataset.color));
        });
        
        // 颜色筛选事件
        document.querySelectorAll('.color-filter-btn').forEach(btn => {
            btn.addEventListener('click', () => this.filterByColor(btn.dataset.color));
        });
        
        // 筛选器折叠/展开
        if (this.toggleFiltersBtn) {
            this.toggleFiltersBtn.addEventListener('click', () => this.toggleFilters());
            
            // 从localStorage恢复筛选器状态
            const savedState = localStorage.getItem('filters-visible');
            if (savedState === 'false') {
                this.filtersVisible = false;
                this.updateFiltersUI();
            }
        }
        
        // 添加笔记区折叠/展开
        if (this.toggleQuickAddBtn) {
            this.toggleQuickAddBtn.addEventListener('click', () => this.toggleQuickAdd());
            
            // 从localStorage恢复添加笔记区状态
            const savedQuickAddState = localStorage.getItem('quick-add-visible');
            if (savedQuickAddState === 'false') {
                this.quickAddVisible = false;
                this.updateQuickAddUI();
            }
        }
        
        // 停止循环播放按钮
        if (this.stopLoopBtn) {
            this.stopLoopBtn.addEventListener('click', () => this.stopLoop());
            this.stopLoopBtn.title = i18n.t('stopLoop');
        }
        
        // 时间跳转按钮事件
        document.getElementById('jump-single-time-btn')?.addEventListener('click', () => {
            this.jumpToTimeInput(document.getElementById('quick-note-time').value);
        });
        document.getElementById('jump-start-time-btn')?.addEventListener('click', () => {
            this.jumpToTimeInput(document.getElementById('start-time').value);
        });
        document.getElementById('jump-end-time-btn')?.addEventListener('click', () => {
            this.jumpToTimeInput(document.getElementById('end-time').value);
        });
        
        // 加载保存的笔记
        this.loadNotesFromStorage();
        
        // 实时更新时间戳显示
        this.startTimeUpdater();
        
        // 设置笔记列表的事件委托
        this.setupNotesListEventDelegation();
        
        // 设置标签区域的事件委托
        this.setupTagAreaEventDelegation();
    }
    
    /**
     * 设置标签区域的事件委托
     */
    setupTagAreaEventDelegation() {
        // 推荐标签区域
        this.suggestedTagsContainer.addEventListener('click', (e) => {
            const target = e.target;
            
            // 移除当前标签
            if (target.classList.contains('remove-tag')) {
                const tagChip = target.closest('.tag-chip');
                if (tagChip) {
                    const tag = tagChip.textContent.trim().replace('×', '').trim();
                    this.removeCurrentTag(tag);
                }
                return;
            }
            
            // 点击标签删除
            if (target.classList.contains('tag-chip') && !target.classList.contains('suggested')) {
                const tag = target.textContent.trim().replace('×', '').trim();
                this.removeCurrentTag(tag);
                return;
            }
            
            // 添加推荐标签
            if (target.classList.contains('suggested') || target.closest('.suggested')) {
                const tagChip = target.classList.contains('suggested') ? target : target.closest('.suggested');
                if (tagChip) {
                    const tag = tagChip.textContent.trim().replace('+', '').trim();
                    this.addSuggestedTag(tag);
                }
                return;
            }
        });
        
        // 标签筛选列表
        this.tagFilterList.addEventListener('click', (e) => {
            const target = e.target;
            const btn = target.classList.contains('tag-filter-btn') ? target : target.closest('.tag-filter-btn');
            if (btn) {
                const tag = btn.dataset.tag;
                this.filterByTag(tag);
            }
        });
    }
    
    /**
     * 设置笔记列表的事件委托
     */
    setupNotesListEventDelegation() {
        this.notesList.addEventListener('click', (e) => {
            const target = e.target;
            
            // 删除按钮
            if (target.classList.contains('delete') || target.closest('.delete')) {
                e.stopPropagation();
                const noteItem = target.closest('.note-item');
                if (noteItem) {
                    const noteId = noteItem.dataset.id;
                    this.deleteNote(noteId);
                }
                return;
            }
            
            // 时间戳点击跳转
            if (target.classList.contains('note-timestamp') || target.closest('.note-timestamp')) {
                e.stopPropagation();
                const noteItem = target.closest('.note-item');
                if (noteItem) {
                    const noteId = noteItem.dataset.id;
                    const note = this.notes.find(n => n.id === noteId);
                    if (note) {
                        this.jumpToNote(note.timestamp);
                    }
                }
                return;
            }
            
            // 编辑时间按钮
            if (target.classList.contains('edit-time') || target.closest('.edit-time')) {
                e.stopPropagation();
                const noteItem = target.closest('.note-item');
                if (noteItem) {
                    const noteId = noteItem.dataset.id;
                    this.startEditTime(noteId);
                }
                return;
            }
            
            // 循环播放按钮
            if (target.classList.contains('loop') || target.closest('.loop')) {
                e.stopPropagation();
                const noteItem = target.closest('.note-item');
                if (noteItem) {
                    const noteId = noteItem.dataset.id;
                    this.loopTimeRange(noteId);
                }
                return;
            }
            
            // 停止循环按钮
            if (target.classList.contains('stop-loop') || target.closest('.stop-loop')) {
                e.stopPropagation();
                this.stopLoop();
                return;
            }
            
            // 展开/折叠按钮
            if (target.classList.contains('expand') || target.closest('.expand')) {
                e.stopPropagation();
                const noteItem = target.closest('.note-item');
                if (noteItem) {
                    const noteId = noteItem.dataset.id;
                    this.toggleNoteExpand(noteId);
                }
                return;
            }
            
            // 编辑笔记内容
            if (target.classList.contains('note-content-display')) {
                const noteItem = target.closest('.note-item');
                if (noteItem) {
                    const noteId = noteItem.dataset.id;
                    this.startEditNote(noteId);
                }
                return;
            }
            
            // 图片预览
            if (target.classList.contains('note-image-thumbnail')) {
                e.stopPropagation();
                this.showImagePreview(target.src);
                return;
            }
            
            // 标签点击筛选
            if (target.classList.contains('tag-chip') && !target.classList.contains('remove-tag')) {
                e.stopPropagation();
                const tag = target.textContent.trim();
                this.filterByTag(tag);
                return;
            }
            
            // 保存编辑按钮
            if (target.classList.contains('save-edit')) {
                const noteId = target.dataset.noteId;
                const textarea = document.getElementById(`edit-${noteId}`);
                if (textarea) {
                    this.saveEditNote(noteId, textarea.value);
                }
                return;
            }
            
            // 取消编辑按钮
            if (target.classList.contains('cancel-edit')) {
                this.cancelEdit();
                return;
            }
        });
        
        // 添加键盘事件处理（Ctrl+Enter保存）
        this.notesList.addEventListener('keydown', (e) => {
            if (e.ctrlKey && e.key === 'Enter') {
                const target = e.target;
                if (target.classList.contains('note-content-edit')) {
                    e.preventDefault();
                    const noteId = target.dataset.noteId;
                    this.saveEditNote(noteId, target.value);
                }
            }
        });
    }
    
    /**
     * 切换筛选器显示/隐藏
     */
    toggleFilters() {
        this.filtersVisible = !this.filtersVisible;
        this.updateFiltersUI();
        
        // 保存状态到localStorage
        localStorage.setItem('filters-visible', this.filtersVisible);
    }
    
    /**
     * 更新筛选器UI状态
     */
    updateFiltersUI() {
        if (this.filtersVisible) {
            this.filtersContainer.classList.remove('hidden');
            this.toggleFiltersBtn.classList.remove('collapsed');
            this.toggleFiltersBtn.title = i18n.t('hideFilters') || '隐藏筛选器';
        } else {
            this.filtersContainer.classList.add('hidden');
            this.toggleFiltersBtn.classList.add('collapsed');
            this.toggleFiltersBtn.title = i18n.t('showFilters') || '显示筛选器';
        }
    }
    
    /**
     * 切换添加笔记区显示/隐藏
     */
    toggleQuickAdd() {
        this.quickAddVisible = !this.quickAddVisible;
        this.updateQuickAddUI();
        
        // 保存状态到localStorage
        localStorage.setItem('quick-add-visible', this.quickAddVisible);
    }
    
    /**
     * 更新添加笔记区UI状态
     */
    updateQuickAddUI() {
        if (this.quickAddVisible) {
            this.quickNoteAddContainer.classList.remove('hidden');
            this.toggleQuickAddBtn.classList.remove('collapsed');
            this.toggleQuickAddBtn.title = i18n.t('hideQuickAdd') || '隐藏添加笔记区';
        } else {
            this.quickNoteAddContainer.classList.add('hidden');
            this.toggleQuickAddBtn.classList.add('collapsed');
            this.toggleQuickAddBtn.title = i18n.t('showQuickAdd') || '显示添加笔记区';
        }
    }
    
    /**
     * 切换时间片段模式
     */
    toggleTimeRangeMode(enabled) {
        this.isTimeRangeMode = enabled;
        const singleTimeContainer = document.querySelector('.single-time-container');
        if (enabled) {
            this.timeInputs.style.display = 'flex';
            if (singleTimeContainer) singleTimeContainer.style.display = 'none';
            // 初始化时间范围为当前时间
            const currentTime = this.videoPlayer.getCurrentTime();
            this.startTime.value = this.formatTime(currentTime);
            this.endTime.value = this.formatTime(currentTime);
        } else {
            this.timeInputs.style.display = 'none';
            if (singleTimeContainer) singleTimeContainer.style.display = 'flex';
        }
    }
    
    /**
     * 设置开始时间为当前视频时间
     */
    setStartTime() {
        if (!this.videoPlayer.isVideoLoaded()) return;
        const currentTime = this.videoPlayer.getCurrentTime();
        this.startTime.value = this.formatTime(currentTime);
    }
    
    /**
     * 设置结束时间为当前视频时间
     */
    setEndTime() {
        if (!this.videoPlayer.isVideoLoaded()) return;
        const currentTime = this.videoPlayer.getCurrentTime();
        this.endTime.value = this.formatTime(currentTime);
    }
    
    /**
     * 按A键设置开始时间（快捷键）
     */
    setStartTimeByKey() {
        if (!this.videoPlayer.isVideoLoaded()) {
            this.showToast(i18n.t('pleaseLoadVideo') || '请先加载视频', 2000);
            return;
        }
        
        // 自动启用时间片段模式
        if (!this.isTimeRangeMode) {
            this.timeRangeToggle.checked = true;
            this.toggleTimeRangeMode(true);
        }
        
        const currentTime = this.videoPlayer.getCurrentTime();
        this.startTime.value = this.formatTime(currentTime);
        
        // 显示成功提示
        this.showSuccessToast(
            i18n.currentLang === 'zh-CN'
                ? `🅰️ 开始时间: ${this.formatTime(currentTime)}`
                : `🅰️ Start time: ${this.formatTime(currentTime)}`,
            2000
        );
    }
    
    /**
     * 按B键设置结束时间（快捷键）
     */
    setEndTimeByKey() {
        if (!this.videoPlayer.isVideoLoaded()) {
            this.showToast(i18n.t('pleaseLoadVideo') || '请先加载视频', 2000);
            return;
        }
        
        // 自动启用时间片段模式
        if (!this.isTimeRangeMode) {
            this.timeRangeToggle.checked = true;
            this.toggleTimeRangeMode(true);
        }
        
        const currentTime = this.videoPlayer.getCurrentTime();
        this.endTime.value = this.formatTime(currentTime);
        
        // 显示成功提示
        this.showSuccessToast(
            i18n.currentLang === 'zh-CN'
                ? `🅱️ 结束时间: ${this.formatTime(currentTime)}`
                : `🅱️ End time: ${this.formatTime(currentTime)}`,
            2000
        );
        
        // 检查时间范围是否有效
        const startSeconds = this.parseTimeToSeconds(this.startTime.value);
        const endSeconds = this.parseTimeToSeconds(this.endTime.value);
        
        if (endSeconds <= startSeconds) {
            this.showToast(
                i18n.currentLang === 'zh-CN'
                    ? '⚠️ 提示: 结束时间应大于开始时间'
                    : '⚠️ Note: End time should be greater than start time',
                3000
            );
        }
    }
    
    /**
     * 将时间文本转换为秒数
     */
    parseTimeToSeconds(timeText) {
        const parts = timeText.split(':').map(p => parseInt(p));
        if (parts.length === 3) {
            const [minutes, seconds, frames] = parts;
            return minutes * 60 + seconds + frames / 30;
        }
        return 0;
    }
    
    /**
     * 实时更新快速笔记的时间戳
     */
    startTimeUpdater() {
        setInterval(() => {
            if (this.videoPlayer.isVideoLoaded()) {
                const currentTime = this.videoPlayer.getCurrentTime();
                this.quickNoteTime.value = this.formatTime(currentTime);
            }
        }, 100);
    }
    
    /**
     * 截取当前视频画面（包含高亮框）
     */
    captureVideoScreenshot() {
        if (!this.videoPlayer.isVideoLoaded()) {
            alert('请先加载视频');
            return;
        }
        
        const video = this.videoPlayer.video;
        
        // 创建canvas来截取视频帧
        const canvas = document.createElement('canvas');
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        const ctx = canvas.getContext('2d');
        
        // 绘制当前视频帧
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        
        // 绘制高亮框到截图上
        if (this.currentHighlightBoxes.length > 0) {
            const videoRect = video.getBoundingClientRect();
            const scaleX = canvas.width / videoRect.width;
            const scaleY = canvas.height / videoRect.height;
            
            ctx.lineWidth = 4;
            
            this.currentHighlightBoxes.forEach(box => {
                ctx.strokeStyle = box.color || this.currentDrawColor;
                ctx.strokeRect(
                    box.x * scaleX,
                    box.y * scaleY,
                    box.width * scaleX,
                    box.height * scaleY
                );
            });
        }
        
        // 转换为base64
        this.currentImage = canvas.toDataURL('image/png');
        this.imagePreview.src = this.currentImage;
        this.imagePreviewContainer.style.display = 'block';
    }
    
    /**
     * 设置绘制事件
     */
    setupDrawingEvents() {
        this.drawingCanvas.addEventListener('mousedown', (e) => this.onDrawStart(e));
        this.drawingCanvas.addEventListener('mousemove', (e) => this.onDrawMove(e));
        this.drawingCanvas.addEventListener('mouseup', (e) => this.onDrawEnd(e));
        this.drawingCanvas.addEventListener('mouseleave', (e) => this.onDrawEnd(e));
    }
    
    /**
     * 开始绘制模式
     */
    startDrawingMode() {
        if (!this.videoPlayer.isVideoLoaded()) {
            alert('请先加载视频');
            return;
        }
        
        if (!this.videoPlayer.video.paused) {
            alert('请先暂停视频再绘制高亮框');
            return;
        }
        
        this.isDrawingMode = true;
        this.drawingCanvas.style.display = 'block';
        
        // 调整canvas尺寸匹配视频
        const video = this.videoPlayer.video;
        const rect = video.getBoundingClientRect();
        this.drawingCanvas.width = rect.width;
        this.drawingCanvas.height = rect.height;
        
        // 清除之前的绘制
        this.drawingCtx.clearRect(0, 0, this.drawingCanvas.width, this.drawingCanvas.height);
        
        // 重新绘制已有的高亮框
        this.redrawHighlightBoxes();
    }
    
    /**
     * 退出绘制模式
     */
    exitDrawingMode() {
        this.isDrawingMode = false;
        this.drawingCanvas.style.display = 'none';
    }
    
    /**
     * 切换绘制颜色
     */
    cycleDrawColor() {
        const colors = ['#FFD700', '#FF6B6B', '#4ECDC4', '#45B7D1', '#FFA07A', '#98D8C8', '#F7DC6F'];
        const currentIndex = colors.indexOf(this.currentDrawColor);
        this.currentDrawColor = colors[(currentIndex + 1) % colors.length];
        
        // 更新绘制按钮的颜色提示
        this.drawHighlightBtn.style.borderLeft = `4px solid ${this.currentDrawColor}`;
    }
    
    /**
     * 开始绘制或选择框
     */
    onDrawStart(e) {
        if (!this.isDrawingMode) return;
        
        const rect = this.drawingCanvas.getBoundingClientRect();
        const mouseX = e.clientX - rect.left;
        const mouseY = e.clientY - rect.top;
        
        // 检查是否点击了删除按钮
        const deleteBoxIndex = this.findDeleteButtonAtPosition(mouseX, mouseY);
        if (deleteBoxIndex !== -1) {
            // 删除框
            this.currentHighlightBoxes.splice(deleteBoxIndex, 1);
            this.redrawHighlightBoxes();
            this.captureVideoScreenshot();
            return;
        }
        
        // 检查是否点击了已有的框
        this.selectedBoxIndex = this.findBoxAtPosition(mouseX, mouseY);
        
        if (this.selectedBoxIndex !== -1) {
            // 选中了一个框，准备拖动
            const box = this.currentHighlightBoxes[this.selectedBoxIndex];
            this.isDragging = true;
            this.dragOffsetX = mouseX - box.x;
            this.dragOffsetY = mouseY - box.y;
            this.redrawHighlightBoxes();
        } else {
            // 没有选中框，开始绘制新框
            this.isDrawing = true;
            this.startX = mouseX;
            this.startY = mouseY;
        }
    }
    
    /**
     * 查找删除按钮位置
     */
    findDeleteButtonAtPosition(x, y) {
        const radius = 10;
        for (let i = this.currentHighlightBoxes.length - 1; i >= 0; i--) {
            const box = this.currentHighlightBoxes[i];
            const btnX = box.x + box.width;
            const btnY = box.y;
            const distance = Math.sqrt((x - btnX) ** 2 + (y - btnY) ** 2);
            if (distance <= radius) {
                return i;
            }
        }
        return -1;
    }
    
    /**
     * 查找鼠标位置的框
     */
    findBoxAtPosition(x, y) {
        for (let i = this.currentHighlightBoxes.length - 1; i >= 0; i--) {
            const box = this.currentHighlightBoxes[i];
            if (x >= box.x && x <= box.x + box.width &&
                y >= box.y && y <= box.y + box.height) {
                return i;
            }
        }
        return -1;
    }
    
    /**
     * 绘制中或拖动中
     */
    onDrawMove(e) {
        if (!this.isDrawingMode) return;
        
        const rect = this.drawingCanvas.getBoundingClientRect();
        const currentX = e.clientX - rect.left;
        const currentY = e.clientY - rect.top;
        
        // 清除canvas并重绘
        this.drawingCtx.clearRect(0, 0, this.drawingCanvas.width, this.drawingCanvas.height);
        
        if (this.isDragging && this.selectedBoxIndex !== -1) {
            // 拖动框
            const box = this.currentHighlightBoxes[this.selectedBoxIndex];
            box.x = currentX - this.dragOffsetX;
            box.y = currentY - this.dragOffsetY;
            this.redrawHighlightBoxes();
        } else if (this.isDrawing) {
            // 绘制新框
            this.redrawHighlightBoxes();
            this.drawingCtx.strokeStyle = this.currentDrawColor;
            this.drawingCtx.lineWidth = 3;
            this.drawingCtx.strokeRect(
                this.startX,
                this.startY,
                currentX - this.startX,
                currentY - this.startY
            );
        } else {
            // 鼠标移动，高亮悬停的框
            const hoverIndex = this.findBoxAtPosition(currentX, currentY);
            this.redrawHighlightBoxes(hoverIndex);
        }
    }
    
    /**
     * 结束绘制或拖动
     */
    onDrawEnd(e) {
        if (!this.isDrawingMode) return;
        
        const rect = this.drawingCanvas.getBoundingClientRect();
        const endX = e.clientX - rect.left;
        const endY = e.clientY - rect.top;
        
        if (this.isDragging) {
            // 结束拖动
            this.isDragging = false;
            this.selectedBoxIndex = -1;
            // 拖动后自动更新截图
            this.captureVideoScreenshot();
        } else if (this.isDrawing) {
            // 结束绘制
            const width = endX - this.startX;
            const height = endY - this.startY;
            
            // 只保存有效的框（宽高大于10像素）
            if (Math.abs(width) > 10 && Math.abs(height) > 10) {
                this.currentHighlightBoxes.push({
                    x: Math.min(this.startX, endX),
                    y: Math.min(this.startY, endY),
                    width: Math.abs(width),
                    height: Math.abs(height),
                    color: this.currentDrawColor
                });
                
                // 画框后自动截图并显示预览，方便用户确认后添加到笔记
                this.captureVideoScreenshot();
            }
            
            this.isDrawing = false;
        }
        
        this.redrawHighlightBoxes();
    }
    
    /**
     * 重新绘制所有高亮框（支持高亮悬停的框）
     */
    redrawHighlightBoxes(hoverIndex = -1) {
        this.drawingCtx.lineWidth = 3;
        this.currentHighlightBoxes.forEach((box, index) => {
            this.drawingCtx.strokeStyle = box.color || this.currentDrawColor;
            
            // 悬停或选中的框加粗显示
            if (index === hoverIndex || index === this.selectedBoxIndex) {
                this.drawingCtx.lineWidth = 5;
                this.drawingCtx.strokeRect(box.x, box.y, box.width, box.height);
                this.drawingCtx.lineWidth = 3;
                
                // 绘制删除按钮（右上角小圆圈）
                this.drawDeleteButton(box.x + box.width, box.y, index);
            } else {
                this.drawingCtx.strokeRect(box.x, box.y, box.width, box.height);
            }
        });
    }
    
    /**
     * 绘制删除按钮
     */
    drawDeleteButton(x, y, boxIndex) {
        const radius = 10;
        this.drawingCtx.fillStyle = '#e74c3c';
        this.drawingCtx.beginPath();
        this.drawingCtx.arc(x, y, radius, 0, Math.PI * 2);
        this.drawingCtx.fill();
        
        // 绘制 X 符号
        this.drawingCtx.strokeStyle = 'white';
        this.drawingCtx.lineWidth = 2;
        this.drawingCtx.beginPath();
        this.drawingCtx.moveTo(x - 4, y - 4);
        this.drawingCtx.lineTo(x + 4, y + 4);
        this.drawingCtx.moveTo(x + 4, y - 4);
        this.drawingCtx.lineTo(x - 4, y + 4);
        this.drawingCtx.stroke();
        this.drawingCtx.lineWidth = 3;
    }
    
    /**
     * 移除图片
     */
    removeImage() {
        this.currentImage = null;
        this.currentHighlightBoxes = [];
        this.imagePreview.src = '';
        this.imagePreviewContainer.style.display = 'none';
        this.imagePreview.classList.remove('highlighted');
        
        // 退出绘制模式
        if (this.isDrawingMode) {
            this.exitDrawingMode();
        }
    }
    
    
    /**
     * 快速添加笔记
     */
    addQuickNote() {
        const content = this.quickNoteInput.value.trim();
        const hasBoxes = this.currentHighlightBoxes.length > 0;
        
        // 验证：至少需要有文本、图片或高亮框之一
        if (!content && !this.currentImage && !hasBoxes) {
            alert(i18n.t('pleaseAddContent') || '请输入笔记内容、添加图片或画框');
            return;
        }
        
        // 验证：必须先加载视频
        if (!this.videoPlayer.isVideoLoaded()) {
            alert(i18n.t('pleaseLoadVideo') || '请先选择视频文件');
            return;
        }
        
        // 获取时间信息
        let timestamp, timeRange = null;
        
        if (this.isTimeRangeMode) {
            // 时间片段模式
            const startSeconds = this.parseTimeToSeconds(this.startTime.value);
            const endSeconds = this.parseTimeToSeconds(this.endTime.value);
            
            if (endSeconds <= startSeconds) {
                alert(i18n.t('endTimeError') || '结束时间必须大于开始时间');
                return;
            }
            
            timestamp = startSeconds; // 使用开始时间作为主时间戳
            timeRange = {
                start: startSeconds,
                end: endSeconds
            };
        } else {
            // 单时间戳模式
            timestamp = this.videoPlayer.getCurrentTime();
        }
        
        const note = {
            id: this.generateId(),
            timestamp: timestamp,
            timeRange: timeRange, // 时间范围（如果是片段模式）
            content: content,
            image: this.currentImage, // 保存图片（含高亮框）
            // 将高亮框以相对坐标形式保存，便于教程模式定位强调
            highlightBoxes: this.currentHighlightBoxes.map(box => {
                // 以当前视频显示尺寸进行归一化（绘制时canvas尺寸与视频显示尺寸一致）
                const videoRect = this.videoPlayer.video.getBoundingClientRect();
                const normX = box.x / videoRect.width;
                const normY = box.y / videoRect.height;
                const normW = box.width / videoRect.width;
                const normH = box.height / videoRect.height;
                return { x: normX, y: normY, width: normW, height: normH, color: box.color || this.currentDrawColor };
            }),
            tags: [...this.currentTags], // 保存标签
            color: this.currentNoteColor, // 保存颜色
            createdAt: new Date().toISOString(),
            videoName: this.videoPlayer.getVideoName()
        };
        
        console.log('📝 添加笔记:', note); // 调试信息
        this.notes.push(note);
        console.log('📋 当前笔记总数:', this.notes.length); // 调试信息
        
        // 更新所有标签集合
        this.currentTags.forEach(tag => this.allTags.add(tag));
        
        // 清除输入
        this.quickNoteInput.value = '';
        this.tagInput.value = '';
        this.currentTags = [];
        this.removeImage(); // 清除图片和高亮框
        this.renderSuggestedTags();
        
        // 保存并重新渲染
        this.saveNotesToStorage();
        this.renderNotes();
        
        console.log('✅ 笔记已保存并渲染'); // 调试信息
        
        // 聚焦回输入框
        this.quickNoteInput.focus();
    }
    
    /**
     * 聚焦快速笔记输入
     */
    focusQuickNote() {
        this.quickNoteInput.focus();
    }
    
    /**
     * 删除笔记（直接删除，无提示）
     */
    deleteNote(noteId) {
        console.log('🗑️ deleteNote called, noteId:', noteId);
        
        // 如果删除的是正在循环播放的笔记，停止循环
        if (this.loopingNoteId === noteId) {
            this.stopLoop();
        }
        
        this.notes = this.notes.filter(n => n.id !== noteId);
        this.saveNotesToStorage();
        this.renderNotes();
        console.log('✅ Note deleted, remaining notes:', this.notes.length);
    }
    
    /**
     * 开始编辑笔记
     */
    startEditNote(noteId) {
        this.editingNoteId = noteId;
        this.renderNotes();
    }
    
    /**
     * 保存编辑的笔记
     */
    saveEditNote(noteId, newContent) {
        const note = this.notes.find(n => n.id === noteId);
        if (note) {
            note.content = newContent.trim();
            note.updatedAt = new Date().toISOString();
            this.saveNotesToStorage();
        }
        this.editingNoteId = null;
        this.renderNotes();
    }
    
    /**
     * 开始编辑时间戳
     */
    startEditTime(noteId) {
        const note = this.notes.find(n => n.id === noteId);
        if (!note) return;
        
        const isTimeRange = note.timeRange !== null && note.timeRange !== undefined;
        let promptText, newTime;
        
        if (isTimeRange) {
            // 编辑时间片段
            const startStr = this.formatTime(note.timeRange.start);
            const endStr = this.formatTime(note.timeRange.end);
            promptText = `编辑时间片段\n当前: ${startStr} - ${endStr}\n\n请输入新的时间范围（格式: MM:SS:FF - MM:SS:FF）:`;
            newTime = prompt(promptText, `${startStr} - ${endStr}`);
            
            // 用户取消了编辑
            if (newTime === null) return;
            
            // 检查格式
            if (newTime && newTime.trim() && newTime.includes('-')) {
                const [startPart, endPart] = newTime.split('-').map(s => s.trim());
                const newStart = this.parseTimeToSeconds(startPart);
                const newEnd = this.parseTimeToSeconds(endPart);
                
                if (newEnd > newStart) {
                    note.timestamp = newStart;
                    note.timeRange = { start: newStart, end: newEnd };
                    note.updatedAt = new Date().toISOString();
                    this.saveNotesToStorage();
                    // 强制重新渲染笔记列表
                    setTimeout(() => {
                        this.renderNotes();
                        console.log('✅ 时间片段已更新:', note.timeRange);
                    }, 0);
                } else {
                    alert(i18n.t('endTimeError') || '结束时间必须大于开始时间');
                }
            }
        } else {
            // 编辑单时间戳
            const currentStr = this.formatTime(note.timestamp);
            promptText = `编辑时间戳\n当前: ${currentStr}\n\n请输入新的时间（格式: MM:SS:FF）:`;
            newTime = prompt(promptText, currentStr);
            
            // 用户取消了编辑
            if (newTime === null) return;
            
            // 检查是否有有效输入
            if (newTime && newTime.trim()) {
                const newTimestamp = this.parseTimeToSeconds(newTime);
                note.timestamp = newTimestamp;
                note.updatedAt = new Date().toISOString();
                this.saveNotesToStorage();
                // 强制重新渲染笔记列表（使用setTimeout确保DOM更新）
                setTimeout(() => {
                    this.renderNotes();
                    console.log('✅ 时间戳已更新:', note.timestamp);
                }, 0);
            }
        }
    }
    
    /**
     * 循环播放时间片段
     */
    loopTimeRange(noteId) {
        const note = this.notes.find(n => n.id === noteId);
        if (!note || !note.timeRange) {
            alert(i18n.t('onlyTimeRangeLoop') || '只有时间片段笔记支持循环播放');
            return;
        }
        
        if (!this.videoPlayer.isVideoLoaded()) {
            alert(i18n.t('pleaseLoadVideo') || '请先加载视频');
            return;
        }
        
        // 跳转到开始时间
        this.videoPlayer.seekTo(note.timeRange.start);
        this.videoPlayer.video.play();
        
        // 设置循环
        if (this.loopInterval) {
            clearInterval(this.loopInterval);
        }
        
        this.isLooping = true;
        this.loopingNoteId = noteId;
        
        // 显示停止循环按钮
        if (this.stopLoopBtn) {
            this.stopLoopBtn.style.display = 'flex';
            this.stopLoopBtn.classList.add('show');
        }
        
        // 监听时间更新，到达结束时间时循环
        // 每次都重新获取笔记，避免引用失效
        this.loopInterval = setInterval(() => {
            const currentNote = this.notes.find(n => n.id === noteId);
            if (!currentNote || !currentNote.timeRange) {
                // 笔记已删除或不再是时间片段，停止循环
                this.stopLoop();
                return;
            }
            
            const currentTime = this.videoPlayer.getCurrentTime();
            if (currentTime >= currentNote.timeRange.end) {
                this.videoPlayer.seekTo(currentNote.timeRange.start);
            }
        }, 100);
        
        // 显示提示
        this.showSuccessToast(
            i18n.currentLang === 'zh-CN' 
                ? `🔁 循环播放: ${this.formatTime(note.timeRange.start)} - ${this.formatTime(note.timeRange.end)}\n点击"停止循环"按钮结束`
                : `🔁 Loop: ${this.formatTime(note.timeRange.start)} - ${this.formatTime(note.timeRange.end)}\nClick "Stop Loop" to end`,
            5000
        );
        
        this.renderNotes();
        console.log('🔁 循环播放已启动:', noteId, note.timeRange);
    }
    
    /**
     * 停止循环播放
     */
    stopLoop() {
        if (this.loopInterval) {
            clearInterval(this.loopInterval);
            this.loopInterval = null;
        }
        this.isLooping = false;
        this.loopingNoteId = null;
        
        // 隐藏停止循环按钮
        if (this.stopLoopBtn) {
            this.stopLoopBtn.style.display = 'none';
            this.stopLoopBtn.classList.remove('show');
        }
        
        this.showSuccessToast(
            i18n.currentLang === 'zh-CN' ? '⏹️ 已停止循环播放' : '⏹️ Loop stopped',
            2000
        );
        this.renderNotes();
        console.log('⏹️ 循环播放已停止');
    }
    
    /**
     * 取消编辑
     */
    cancelEdit() {
        this.editingNoteId = null;
        this.renderNotes();
    }
    
    /**
     * 跳转到笔记时间点
     */
    jumpToNote(timestamp) {
        console.log('🎯 jumpToNote called, timestamp:', timestamp);
        if (!this.videoPlayer.isVideoLoaded()) {
            console.warn('⚠️ Video not loaded');
            alert('请先加载视频');
            return;
        }
        this.videoPlayer.seekTo(timestamp);
        console.log('✅ Jumped to:', timestamp);
    }
    
    /**
     * 切换笔记展开/折叠状态
     */
    toggleNoteExpand(noteId) {
        if (this.expandedNoteIds.has(noteId)) {
            this.expandedNoteIds.delete(noteId);
        } else {
            this.expandedNoteIds.add(noteId);
        }
        this.renderNotes();
    }
    
    /**
     * 渲染笔记列表
     */
    renderNotes() {
        // 获取过滤后的笔记（创建新数组，避免引用问题）
        let filteredNotes = [...this.getFilteredNotes()];
        
        // 标签筛选
        if (this.selectedTagFilter !== 'all') {
            filteredNotes = filteredNotes.filter(note => 
                note.tags && note.tags.includes(this.selectedTagFilter)
            );
        }
        
        // 颜色筛选
        if (this.selectedColorFilter !== 'all') {
            filteredNotes = filteredNotes.filter(note => 
                (note.color || 'blue') === this.selectedColorFilter
            );
        }
        
        // 渲染筛选器
        this.renderTagFilters();
        this.updateColorFilterUI();
        
        if (filteredNotes.length === 0) {
            this.notesList.innerHTML = `
                <div class="notes-empty">
                    <p>${i18n.t('noNotes')}</p>
                    <p>${i18n.t('addNoteHint')}</p>
                </div>
            `;
            return;
        }
        
        // 按时间戳排序（创建新数组）
        const sortedNotes = [...filteredNotes].sort((a, b) => a.timestamp - b.timestamp);
        
        this.notesList.innerHTML = sortedNotes.map(note => {
            const isEditing = this.editingNoteId === note.id;
            const isExpanded = this.expandedNoteIds.has(note.id);
            const needsExpand = note.content.length > 50 || note.content.includes('\n');
            
            const isLooping = this.loopingNoteId === note.id;
            
            return `
                <div class="note-item ${isEditing ? 'editing' : ''} ${isExpanded ? 'expanded' : ''} ${isLooping ? 'looping' : ''}" data-id="${note.id}" data-color="${note.color || 'blue'}">
                    <div class="note-header">
                        <div class="note-timestamp" title="${note.timeRange ? '点击跳转到开始时间' : '点击跳转到此时间'}">
                            ${note.timeRange ? `
                                <span class="timestamp-range">
                                    <span class="timestamp-text">${this.formatTime(note.timeRange.start)}</span>
                                    <span class="range-separator">-</span>
                                    <span class="timestamp-text">${this.formatTime(note.timeRange.end)}</span>
                                    <span class="range-duration">(${this.formatDuration(note.timeRange.end - note.timeRange.start)})</span>
                                </span>
                            ` : `
                                <span class="timestamp-text">${this.formatTime(note.timestamp)}</span>
                            `}
                        </div>
                        <div class="note-actions">
                            ${!isEditing ? `
                                <button class="note-action-btn edit-time" title="编辑时间">⏱️</button>
                                ${note.timeRange ? `
                                    ${isLooping ? `
                                        <button class="note-action-btn stop-loop" title="停止循环">⏹️</button>
                                    ` : `
                                        <button class="note-action-btn loop" title="循环播放">🔁</button>
                                    `}
                                ` : ''}
                                ${needsExpand ? `
                                    <button class="note-action-btn expand" title="${isExpanded ? '折叠' : '展开'}">
                                        ${isExpanded ? '▲' : '▼'}
                                    </button>
                                ` : ''}
                                <button class="note-action-btn delete" title="删除">🗑️</button>
                            ` : ''}
                        </div>
                    </div>
                    <div class="note-content">
                        ${isEditing ? `
                            <textarea class="note-content-edit" id="edit-${note.id}" data-note-id="${note.id}">${this.escapeHtml(note.content)}</textarea>
                            <div class="note-edit-actions" style="margin-top: 8px; display: flex; gap: 8px;">
                                <button class="btn btn-primary btn-sm save-edit" data-note-id="${note.id}">保存</button>
                                <button class="btn btn-secondary btn-sm cancel-edit">取消</button>
                            </div>
                        ` : `
                            <div class="note-content-wrapper">
                                ${note.image ? `
                                    <img src="${note.image}" class="note-image-thumbnail" alt="笔记图片" title="点击放大">
                                ` : ''}
                                <div class="note-text-area">
                                    ${note.content ? `
                                        <div class="note-content-display ${isExpanded ? 'expanded' : 'collapsed'}">
                                            ${this.escapeHtml(note.content)}
                                        </div>
                                    ` : ''}
                                    ${note.highlightBoxes && note.highlightBoxes.length > 0 ? `
                                        <div class="note-boxes-info">
                                            📍 已标记 ${note.highlightBoxes.length} 个高亮框
                                            ${note.highlightBoxes.map(box => `<span class="box-color-indicator" style="background: ${box.color || '#FFD700'}"></span>`).join('')}
                                        </div>
                                    ` : ''}
                                    ${note.tags && note.tags.length > 0 ? `
                                        <div class="note-tags">
                                            ${note.tags.map(tag => `
                                                <span class="tag-chip">
                                                    ${this.escapeHtml(tag)}
                                                </span>
                                            `).join('')}
                                        </div>
                                    ` : ''}
                                </div>
                            </div>
                        `}
                    </div>
                </div>
            `;
        }).join('');
        
        // 如果正在编辑，聚焦到编辑框
        if (this.editingNoteId) {
            setTimeout(() => {
                const editBox = document.getElementById(`edit-${this.editingNoteId}`);
                if (editBox) {
                    editBox.focus();
                    editBox.setSelectionRange(editBox.value.length, editBox.value.length);
                }
            }, 0);
        }
    }
    
    /**
     * 搜索笔记
     */
    handleSearch(query) {
        this.searchQuery = query.toLowerCase();
        this.renderNotes();
    }
    
    /**
     * 获取过滤后的笔记
     */
    getFilteredNotes() {
        if (!this.searchQuery) return this.notes;
        
        return this.notes.filter(note => 
            note.content.toLowerCase().includes(this.searchQuery)
        );
    }
    
    /**
     * 导出笔记为JSON文件（支持自动创建文件夹）
     */
    async exportNotes() {
        if (this.notes.length === 0) {
            alert(i18n.t('noNotesToExport') || '没有可导出的笔记');
            return;
        }
        
        const videoName = this.videoPlayer.getVideoName() || 'unknown';
        const now = new Date();
        const timestamp = now.toISOString().replace(/[:.]/g, '-').slice(0, -5); // YYYY-MM-DDTHH-MM-SS
        const version = this.getNotesVersion();
        
        const data = {
            version: '3.2',
            videoName: videoName,
            exportDate: now.toISOString(),
            notesCount: this.notes.length,
            notes: this.notes
        };
        
        const json = JSON.stringify(data, null, 2);
        
        // 清理视频名称用于文件名和文件夹名
        const cleanVideoName = videoName.replace(/\.[^/.]+$/, '').replace(/[^a-zA-Z0-9\u4e00-\u9fa5_-]/g, '_');
        const filename = `${cleanVideoName}_${timestamp}_v${version}.json`;
        
        // 检查是否支持 File System Access API
        if ('showDirectoryPicker' in window) {
            try {
                await this.exportWithFolderStructure(json, cleanVideoName, filename);
                console.log(`📤 导出笔记到文件夹: notes/${cleanVideoName}/${filename}`);
                return;
            } catch (error) {
                if (error.name === 'AbortError') {
                    console.log('用户取消了文件夹选择');
                    return;
                }
                console.warn('文件夹导出失败，使用传统下载方式:', error);
            }
        }
        
        // 降级方案：传统下载方式
        this.exportWithTraditionalDownload(json, filename, cleanVideoName);
    }
    
    /**
     * 使用 File System Access API 导出（自动创建文件夹）
     */
    async exportWithFolderStructure(jsonContent, videoName, filename) {
        try {
            // 请求用户选择保存目录
            const dirHandle = await window.showDirectoryPicker({
                mode: 'readwrite',
                startIn: 'documents'
            });
            
            // 创建 notes 文件夹
            const notesFolder = await dirHandle.getDirectoryHandle('notes', { create: true });
            
            // 创建视频名称文件夹
            const videoFolder = await notesFolder.getDirectoryHandle(videoName, { create: true });
            
            // 创建并写入文件
            const fileHandle = await videoFolder.getFileHandle(filename, { create: true });
            const writable = await fileHandle.createWritable();
            await writable.write(jsonContent);
            await writable.close();
            
            // 显示成功提示
            this.showSuccessToast(i18n.currentLang === 'zh-CN' 
                ? `✅ 笔记已保存到: notes/${videoName}/${filename}`
                : `✅ Notes saved to: notes/${videoName}/${filename}`
            );
            
            console.log(`📁 文件夹结构已创建: notes/${videoName}/${filename}`);
        } catch (error) {
            throw error;
        }
    }
    
    /**
     * 传统下载方式（降级方案）
     */
    exportWithTraditionalDownload(jsonContent, filename, videoName) {
        const blob = new Blob([jsonContent], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        a.click();
        
        URL.revokeObjectURL(url);
        
        // 显示文件夹组织建议
        this.showFolderSuggestion(videoName, filename);
        
        console.log(`📤 导出笔记: ${filename}`);
        console.log(`📁 建议保存路径: notes/${videoName}/${filename}`);
    }
    
    /**
     * 显示文件夹组织建议
     */
    showFolderSuggestion(videoName, filename) {
        const message = i18n.currentLang === 'zh-CN' 
            ? `笔记已导出为: ${filename}\n\n建议文件夹结构:\nnotes/\n  └─ ${videoName}/\n      └─ ${filename}\n\n您可以在本地创建"notes/${videoName}/"文件夹来组织笔记。`
            : `Notes exported as: ${filename}\n\nSuggested folder structure:\nnotes/\n  └─ ${videoName}/\n      └─ ${filename}\n\nYou can create "notes/${videoName}/" folder locally to organize your notes.`;
        
        // 创建提示Toast
        const toast = document.createElement('div');
        toast.className = 'toast-notification toast-folder-suggestion';
        toast.innerHTML = `
            <div style="text-align: left; white-space: pre-line; max-width: 400px;">
                <strong>📁 ${i18n.t('folderSuggestion') || '文件夹建议'}</strong><br>
                ${message}
            </div>
        `;
        toast.style.cssText = `
            padding: 16px 20px;
            font-size: 13px;
            line-height: 1.6;
        `;
        document.body.appendChild(toast);
        
        setTimeout(() => {
            toast.classList.add('show');
        }, 10);
        
        setTimeout(() => {
            toast.classList.remove('show');
            setTimeout(() => toast.remove(), 300);
        }, 8000); // 显示8秒
    }
    
    /**
     * 获取笔记版本号（基于修改次数）
     */
    getNotesVersion() {
        const videoName = this.videoPlayer.getVideoName();
        const versionKey = `notes-version-${videoName}`;
        let version = parseInt(localStorage.getItem(versionKey) || '1');
        localStorage.setItem(versionKey, (version + 1).toString());
        return version;
    }
    
    /**
     * 导入笔记
     */
    importNotes(e) {
        const file = e.target.files[0];
        if (!file) return;
        
        const reader = new FileReader();
        reader.onload = (event) => {
            try {
                const data = JSON.parse(event.target.result);
                
                if (!data.notes || !Array.isArray(data.notes)) {
                    throw new Error('无效的笔记文件格式');
                }
                
                // 合并或替换笔记
                if (confirm('是否替换当前笔记？\n点击"确定"替换，点击"取消"合并')) {
                    this.notes = data.notes;
                } else {
                    // 合并笔记，避免ID冲突
                    data.notes.forEach(note => {
                        note.id = this.generateId();
                        this.notes.push(note);
                    });
                }
                
                this.saveNotesToStorage();
                this.renderNotes();
                alert('笔记导入成功！');
            } catch (error) {
                alert('导入失败：' + error.message);
            }
        };
        
        reader.readAsText(file);
        e.target.value = ''; // 重置文件输入
    }
    
    /**
     * 保存笔记到LocalStorage（按视频分别存储）
     */
    saveNotesToStorage() {
        const videoName = this.videoPlayer.getVideoName() || 'default';
        const storageKey = `dance-notes-${videoName}`;
        
        const data = {
            videoName: videoName,
            lastUpdated: new Date().toISOString(),
            notesCount: this.notes.length,
            notes: this.notes
        };
        
        localStorage.setItem(storageKey, JSON.stringify(data));
        
        // 更新视频列表索引
        this.updateVideoIndex(videoName);
        console.log(`保存笔记到: ${storageKey}, 共 ${this.notes.length} 条`);
    }
    
    /**
     * 更新视频索引列表
     */
    updateVideoIndex(videoName) {
        let index = JSON.parse(localStorage.getItem('dance-videos-index') || '[]');
        if (!index.includes(videoName)) {
            index.push(videoName);
            localStorage.setItem('dance-videos-index', JSON.stringify(index));
        }
    }
    
    /**
     * 从LocalStorage加载笔记（自动加载当前视频的笔记）
     */
    loadNotesFromStorage() {
        const videoName = this.videoPlayer.getVideoName();
        if (!videoName) {
            console.log('没有视频，跳过加载笔记');
            return;
        }
        
        const storageKey = `dance-notes-${videoName}`;
        const data = localStorage.getItem(storageKey);
        
        if (data) {
            try {
                const parsed = JSON.parse(data);
                this.notes = parsed.notes || [];
                this.renderNotes();
                console.log(`自动加载笔记: ${storageKey}, 共 ${this.notes.length} 条`);
                
                if (this.notes.length > 0) {
                    this.showAutoLoadMessage(this.notes.length);
                }
            } catch (error) {
                console.error('加载笔记失败:', error);
            }
        } else {
            console.log(`没有找到笔记: ${storageKey}`);
            this.notes = [];
            this.renderNotes();
        }
    }
    
    /**
     * 显示自动加载提示
     */
    showAutoLoadMessage(count) {
        const message = i18n.t('autoLoadedNotes', { count });
        // 创建临时提示
        const toast = document.createElement('div');
        toast.className = 'toast-notification';
        toast.textContent = message;
        document.body.appendChild(toast);
        
        setTimeout(() => {
            toast.classList.add('show');
        }, 10);
        
        setTimeout(() => {
            toast.classList.remove('show');
            setTimeout(() => toast.remove(), 300);
        }, 2000);
    }
    
    /**
     * 显示成功提示
     */
    showSuccessToast(message, duration = 3000) {
        const toast = document.createElement('div');
        toast.className = 'toast-notification toast-success';
        toast.textContent = message;
        document.body.appendChild(toast);
        
        setTimeout(() => {
            toast.classList.add('show');
        }, 10);
        
        setTimeout(() => {
            toast.classList.remove('show');
            setTimeout(() => toast.remove(), 300);
        }, duration);
    }
    
    /**
     * 清除当前视频的所有笔记（换视频时使用）
     */
    clearNotes() {
        if (this.notes.length > 0) {
            if (confirm('切换视频将清除当前笔记，是否继续？\n建议先导出笔记')) {
                this.notes = [];
                this.saveNotesToStorage();
                this.renderNotes();
            }
        }
    }
    
    /**
     * 生成唯一ID
     */
    generateId() {
        return Date.now().toString(36) + Math.random().toString(36).substr(2);
    }
    
    /**
     * 格式化时间 (秒 -> MM:SS:FF)
     * FF = 帧数，假设30fps
     */
    formatTime(seconds) {
        const minutes = Math.floor(seconds / 60);
        const secs = Math.floor(seconds % 60);
        const frames = Math.floor((seconds % 1) * 30); // 假设30fps
        return `${String(minutes).padStart(2, '0')}:${String(secs).padStart(2, '0')}:${String(frames).padStart(2, '0')}`;
    }
    
    /**
     * 格式化时长 (秒 -> 可读格式)
     */
    formatDuration(seconds) {
        const minutes = Math.floor(seconds / 60);
        const secs = Math.floor(seconds % 60);
        if (minutes > 0) {
            return `${minutes}分${secs}秒`;
        }
        return `${secs}秒`;
    }
    
    /**
     * 转义HTML防止XSS
     */
    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
    
    /**
     * 显示图片预览（放大）
     */
    showImagePreview(imageSrc) {
        // 创建模态框显示大图
        const modal = document.createElement('div');
        modal.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: rgba(0,0,0,0.9);
            display: flex;
            align-items: center;
            justify-content: center;
            z-index: 10000;
            cursor: pointer;
        `;
        
        const img = document.createElement('img');
        img.src = imageSrc;
        img.style.cssText = `
            max-width: 90%;
            max-height: 90%;
            border-radius: 8px;
        `;
        
        modal.appendChild(img);
        document.body.appendChild(modal);
        
        // 点击关闭
        modal.addEventListener('click', () => {
            document.body.removeChild(modal);
        });
    }
    
    /**
     * 从时间输入跳转
     */
    jumpToTimeInput(timeValue) {
        if (!timeValue) return;
        
        if (!this.videoPlayer.isVideoLoaded()) {
            this.showToast(i18n.t('pleaseLoadVideo') || '请先加载视频', 2000);
            return;
        }
        
        try {
            const seconds = this.parseTimeToSeconds(timeValue);
            this.videoPlayer.seekTo(seconds);
            this.showSuccessToast(
                i18n.currentLang === 'zh-CN'
                    ? `✓ 已跳转到 ${this.formatTime(seconds)}`
                    : `✓ Jumped to ${this.formatTime(seconds)}`,
                1500
            );
        } catch (error) {
            this.showToast(
                i18n.currentLang === 'zh-CN'
                    ? '⚠️ 时间格式错误'
                    : '⚠️ Invalid time format',
                2000
            );
        }
    }
    
    /**
     * 笔记区时间跳转（旧方法，保留兼容性）
     */
    jumpToCustomTime() {
        if (!this.notesJumpTimeInput) return; // 元素不存在则返回
        
        const input = this.notesJumpTimeInput.value.trim();
        if (!input) {
            this.showToast(i18n.t('pleaseEnterTime') || '请输入时间', 2000);
            return;
        }
        
        if (!this.videoPlayer.isVideoLoaded()) {
            this.showToast(i18n.t('pleaseLoadVideo') || '请先加载视频', 2000);
            return;
        }
        
        try {
            // 支持多种格式：MM:SS 或 M:SS 或 SS
            const seconds = this.parseTimeToSeconds(input);
            const videoDuration = this.videoPlayer.video.duration;
            
            if (seconds < 0 || seconds > videoDuration) {
                this.showToast(
                    i18n.currentLang === 'zh-CN' 
                        ? `⚠️ 时间超出范围 (0 - ${this.formatTime(videoDuration)})`
                        : `⚠️ Time out of range (0 - ${this.formatTime(videoDuration)})`,
                    3000
                );
                return;
            }
            
            // 跳转
            this.videoPlayer.seekTo(seconds);
            this.videoPlayer.video.play();
            
            // 成功提示
            this.showSuccessToast(
                i18n.currentLang === 'zh-CN'
                    ? `✓ 已跳转到 ${this.formatTime(seconds)}`
                    : `✓ Jumped to ${this.formatTime(seconds)}`,
                2000
            );
            
            // 清空输入框
            this.notesJumpTimeInput.value = '';
            
        } catch (error) {
            this.showToast(
                i18n.currentLang === 'zh-CN'
                    ? '⚠️ 时间格式错误，请使用 MM:SS 格式'
                    : '⚠️ Invalid time format, use MM:SS',
                3000
            );
        }
    }
    
    /**
     * 显示普通提示
     */
    showToast(message, duration = 2000) {
        const toast = document.createElement('div');
        toast.className = 'toast-notification';
        toast.textContent = message;
        document.body.appendChild(toast);
        
        setTimeout(() => toast.classList.add('show'), 10);
        
        setTimeout(() => {
            toast.classList.remove('show');
            setTimeout(() => document.body.removeChild(toast), 300);
        }, duration);
    }
    
    /**
     * 标签功能
     */
    
    handleTagInput() {
        const value = this.tagInput.value.trim();
        // 实时显示推荐标签
        this.renderSuggestedTags();
    }
    
    addTagFromInput() {
        const value = this.tagInput.value.trim();
        if (!value) return;
        
        // 支持逗号分隔多个标签
        const tags = value.split(',').map(t => t.trim()).filter(t => t);
        tags.forEach(tag => {
            if (!this.currentTags.includes(tag)) {
                this.currentTags.push(tag);
            }
        });
        
        this.tagInput.value = '';
        this.renderSuggestedTags();
    }
    
    removeCurrentTag(tag) {
        this.currentTags = this.currentTags.filter(t => t !== tag);
        this.renderSuggestedTags();
    }
    
    renderSuggestedTags() {
        // 显示当前已添加的标签
        let html = '';
        
        // 当前标签
        this.currentTags.forEach(tag => {
            html += `<span class="tag-chip">
                ${this.escapeHtml(tag)}
                <span class="remove-tag">×</span>
            </span>`;
        });
        
        // 推荐标签（从已有标签中过滤）
        const suggested = Array.from(this.allTags)
            .filter(tag => !this.currentTags.includes(tag))
            .slice(0, 5);
        
        suggested.forEach(tag => {
            html += `<span class="tag-chip suggested">
                + ${this.escapeHtml(tag)}
            </span>`;
        });
        
        this.suggestedTagsContainer.innerHTML = html;
    }
    
    addSuggestedTag(tag) {
        if (!this.currentTags.includes(tag)) {
            this.currentTags.push(tag);
            this.renderSuggestedTags();
        }
    }
    
    /**
     * 标签筛选
     */
    filterByTag(tag) {
        this.selectedTagFilter = tag;
        this.renderNotes();
        this.updateTagFilterUI();
    }
    
    updateTagFilterUI() {
        // 更新标签筛选按钮的激活状态
        document.querySelectorAll('.tag-filter-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        
        const activeBtn = document.querySelector(`[data-tag="${this.selectedTagFilter}"]`);
        if (activeBtn) {
            activeBtn.classList.add('active');
        }
    }
    
    renderTagFilters() {
        // 收集所有标签及其数量
        const tagCounts = {};
        this.notes.forEach(note => {
            if (note.tags && note.tags.length > 0) {
                note.tags.forEach(tag => {
                    tagCounts[tag] = (tagCounts[tag] || 0) + 1;
                    this.allTags.add(tag);
                });
            }
        });
        
        // 渲染标签筛选按钮
        let html = '';
        Object.entries(tagCounts)
            .sort((a, b) => b[1] - a[1]) // 按数量降序
            .forEach(([tag, count]) => {
                html += `
                    <button class="tag-filter-btn" data-tag="${this.escapeHtml(tag)}">
                        ${this.escapeHtml(tag)}
                        <span class="tag-count">(${count})</span>
                    </button>
                `;
            });
        
        this.tagFilterList.innerHTML = html;
        this.updateTagFilterUI();
    }
    
    /**
     * 为笔记添加/删除标签
     */
    addTagToNote(noteId, tag) {
        const note = this.notes.find(n => n.id === noteId);
        if (note) {
            if (!note.tags) note.tags = [];
            if (!note.tags.includes(tag)) {
                note.tags.push(tag);
                this.allTags.add(tag);
                this.saveNotesToStorage();
                this.renderNotes();
            }
        }
    }
    
    removeTagFromNote(noteId, tag) {
        const note = this.notes.find(n => n.id === noteId);
        if (note && note.tags) {
            note.tags = note.tags.filter(t => t !== tag);
            this.saveNotesToStorage();
            this.renderNotes();
        }
    }
    
    /**
     * 颜色功能
     */
    
    selectNoteColor(color) {
        this.currentNoteColor = color;
        
        // 更新UI
        document.querySelectorAll('.color-option').forEach(btn => {
            btn.classList.remove('active');
            btn.textContent = '';
        });
        
        const selectedBtn = document.querySelector(`[data-color="${color}"]`);
        if (selectedBtn && selectedBtn.classList.contains('color-option')) {
            selectedBtn.classList.add('active');
            selectedBtn.textContent = '✓';
        }
    }
    
    filterByColor(color) {
        this.selectedColorFilter = color;
        this.renderNotes();
    }
    
    updateColorFilterUI() {
        document.querySelectorAll('.color-filter-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        
        const activeBtn = document.querySelector(`.color-filter-btn[data-color="${this.selectedColorFilter}"]`);
        if (activeBtn) {
            activeBtn.classList.add('active');
        }
    }
}
