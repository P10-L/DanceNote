/**
 * 教程预览模式管理器
 */
class TutorialMode {
    constructor(videoPlayer, notesManager) {
        this.videoPlayer = videoPlayer;
        this.notesManager = notesManager;
        this.enabled = false;
        this.currentNote = null;
        this.updateInterval = null;
        this.fontSize = 16; // 默认字号
        
        // DOM 元素
        this.tutorialOverlay = document.getElementById('tutorial-overlay');
        this.tutorialNoteDisplay = document.getElementById('tutorial-note-display');
        this.tutorialToggle = document.getElementById('tutorial-mode-toggle');
        this.fontSizeSelect = document.getElementById('font-size-select');
        
        this.init();
    }
    
    init() {
        // 教程模式开关
        this.tutorialToggle.addEventListener('change', (e) => {
            this.toggle(e.target.checked);
        });
        
        // 字号选择
        this.fontSizeSelect.addEventListener('change', (e) => {
            this.fontSize = parseInt(e.target.value);
            console.log(`教程字号设置为: ${this.fontSize}px`);
        });
    }
    
    /**
     * 切换教程模式
     */
    toggle(enabled) {
        this.enabled = enabled;
        
        if (enabled) {
            this.start();
        } else {
            this.stop();
        }
    }
    
    /**
     * 启动教程模式
     */
    start() {
        if (!this.videoPlayer.isVideoLoaded()) {
            alert('请先加载视频');
            this.tutorialToggle.checked = false;
            this.enabled = false;
            return;
        }
        
        this.tutorialOverlay.style.display = 'flex';
        // 清理旧的强调元素
        this.clearEmphasis();
        
        // 开始监听视频时间更新
        this.updateInterval = setInterval(() => {
            this.updateDisplay();
        }, 200);
    }
    
    /**
     * 停止教程模式
     */
    stop() {
        this.tutorialOverlay.style.display = 'none';
        this.tutorialNoteDisplay.innerHTML = '';
        this.clearEmphasis();
        
        if (this.updateInterval) {
            clearInterval(this.updateInterval);
            this.updateInterval = null;
        }
    }
    
    /**
     * 更新显示
     */
    updateDisplay() {
        if (!this.enabled) return;
        
        const currentTime = this.videoPlayer.getCurrentTime();
        const notes = this.notesManager.notes;
        
        // 找到当前时间点附近的所有笔记（包括时间片段）
        const relevantNotes = notes.filter(note => {
            if (note.timeRange) {
                // 时间片段笔记：当前时间在范围内
                return currentTime >= note.timeRange.start && currentTime <= note.timeRange.end;
            } else {
                // 单时间戳笔记：前后0.5秒范围内
                const timeDiff = Math.abs(note.timestamp - currentTime);
                return timeDiff < 0.5;
            }
        });
        
        if (relevantNotes.length > 0) {
            // 将多个笔记的 ID 组合作为唯一标识
            const notesKey = relevantNotes.map(n => n.id).join(',');
            if (notesKey !== this.currentNote) {
                this.currentNote = notesKey;
                this.displayNotes(relevantNotes);
            }
        } else if (this.currentNote) {
            // 没有匹配的笔记，清空显示和强调框
            this.currentNote = null;
            this.tutorialNoteDisplay.innerHTML = '';
            const oldNotes = this.tutorialOverlay.querySelectorAll('.tutorial-individual-note');
            oldNotes.forEach(n => n.remove());
            this.clearEmphasis();
        }
    }
    
    /**
     * 显示多个笔记（分别显示在不同位置）
     */
    displayNotes(notes) {
        // 清空主显示区域
        this.tutorialNoteDisplay.innerHTML = '';
        
        // 清除旧的独立笔记元素
        const oldNotes = this.tutorialOverlay.querySelectorAll('.tutorial-individual-note');
        oldNotes.forEach(n => n.remove());
        
        // 为每个笔记创建独立的显示元素
        notes.forEach((note, index) => {
            if (note.content) {
                const noteEl = document.createElement('div');
                noteEl.className = 'tutorial-individual-note';
                noteEl.textContent = note.content;
                
                // 获取笔记对应的颜色（从高亮框获取，如果有的话）
                const boxColor = this.getNoteColor(note);
                // 使用更透明的白色背景，不遮挡舞蹈动作
                noteEl.style.backgroundColor = 'rgba(255, 255, 255, 0.55)';
                noteEl.style.borderColor = boxColor;
                noteEl.style.color = boxColor;
                noteEl.style.fontSize = `${this.fontSize}px`;
                
                this.tutorialOverlay.appendChild(noteEl);
                
                // 根据笔记的高亮框定位
                this.positionIndividualNote(noteEl, note, index, notes.length);
            }
        });

        // 根据所有笔记的高亮框，添加强调标记
        this.renderEmphasisForNotes(notes);
    }
    
    /**
     * 获取笔记的颜色（从第一个高亮框获取）
     */
    getNoteColor(note) {
        if (note.highlightBoxes && note.highlightBoxes.length > 0) {
            return note.highlightBoxes[0].color || '#FFD700';
        }
        // 默认使用蓝色（更适合浅色背景）
        return '#3498db';
    }
    
    /**
     * 将hex颜色转为rgba
     */
    hexToRgba(hex, alpha) {
        // 移除 # 号
        hex = hex.replace('#', '');
        
        // 解析 RGB 值
        const r = parseInt(hex.substring(0, 2), 16);
        const g = parseInt(hex.substring(2, 4), 16);
        const b = parseInt(hex.substring(4, 6), 16);
        
        return `rgba(${r}, ${g}, ${b}, ${alpha})`;
    }

    /**
     * 渲染多个笔记的高亮框
     */
    renderEmphasisForNotes(notes) {
        this.clearEmphasis();
        
        const videoEl = this.videoPlayer.video;
        const rect = videoEl.getBoundingClientRect();
        console.log('视频位置:', rect); // 调试信息
        
        let totalBoxes = 0;
        notes.forEach(note => {
            const boxes = Array.isArray(note.highlightBoxes) ? note.highlightBoxes : [];
            totalBoxes += boxes.length;
            
            boxes.forEach((box, index) => {
                console.log(`渲染框:`, box); // 调试信息
                
                // 绘制一个彩色边框层，强调原有框位置
                const outline = document.createElement('div');
                outline.className = 'tutorial-emphasis-outline';
                outline.style.left = `${box.x * rect.width}px`;
                outline.style.top = `${box.y * rect.height}px`;
                outline.style.width = `${box.width * rect.width}px`;
                outline.style.height = `${box.height * rect.height}px`;
                outline.style.borderColor = box.color || '#FFD700';
                this.tutorialOverlay.appendChild(outline);
                console.log(`边框创建:`, outline.style.cssText); // 调试信息

                // 左上角脉冲点
                const marker = document.createElement('div');
                marker.className = 'tutorial-emphasis-marker';
                marker.style.left = `${Math.max(0, (box.x * rect.width) - 8)}px`;
                marker.style.top = `${Math.max(0, (box.y * rect.height) - 8)}px`;
                marker.style.background = box.color || '#FFD700';
                this.tutorialOverlay.appendChild(marker);
                console.log(`标记创建:`, marker.style.cssText); // 调试信息
            });
        });
        
        console.log(`教程模式渲染了 ${totalBoxes} 个高亮框`); // 调试信息
    }

    /**
     * 定位单个笔记显示位置（在框外面）
     */
    positionIndividualNote(noteEl, note, index, total) {
        const videoEl = this.videoPlayer.video;
        const rect = videoEl.getBoundingClientRect();
        const boxes = Array.isArray(note.highlightBoxes) ? note.highlightBoxes : [];
        
        if (boxes.length === 0) {
            // 没有高亮框，根据索引分散显示在底部（更靠下）
            const spacing = rect.width / (total + 1);
            noteEl.style.left = `${spacing * (index + 1)}px`;
            noteEl.style.top = 'auto';
            noteEl.style.bottom = `${20 + index * 10}px`; // 改为20px，更靠近底部
            noteEl.style.transform = 'translateX(-50%)';
            console.log(`笔记 ${index} 显示在底部`);
        } else {
            // 有高亮框，计算框的边界
            let minX = 1, minY = 1, maxX = 0, maxY = 0;
            boxes.forEach(box => {
                minX = Math.min(minX, box.x);
                minY = Math.min(minY, box.y);
                maxX = Math.max(maxX, box.x + box.width);
                maxY = Math.max(maxY, box.y + box.height);
            });
            
            // 计算框的中心
            const centerX = (minX + maxX) / 2 * rect.width;
            const centerY = (minY + maxY) / 2 * rect.height;
            
            // 计算框的边界（像素）
            const boxTop = minY * rect.height;
            const boxBottom = maxY * rect.height;
            const boxLeft = minX * rect.width;
            const boxRight = maxX * rect.width;
            
            // 添加水平偏移避免重叠（当有多个笔记时）
            const horizontalOffset = total > 1 ? (index - (total - 1) / 2) * 20 : 0;
            
            // 判断框在上半部分还是下半部分，文本显示在框外
            if (centerY < rect.height / 2) {
                // 框在上半部分，笔记显示在框的上方外面
                noteEl.style.left = `${centerX + horizontalOffset}px`;
                noteEl.style.top = `${Math.max(10, boxTop - 35 - index * 10)}px`;
                noteEl.style.bottom = 'auto';
                noteEl.style.transform = 'translateX(-50%)';
                console.log(`笔记 ${index} 显示在框上方外面`);
            } else {
                // 框在下半部分，笔记显示在框的下方外面
                noteEl.style.left = `${centerX + horizontalOffset}px`;
                noteEl.style.top = `${Math.min(rect.height - 35, boxBottom + 10 + index * 10)}px`;
                noteEl.style.bottom = 'auto';
                noteEl.style.transform = 'translateX(-50%)';
                console.log(`笔记 ${index} 显示在框下方外面`);
            }
        }
    }

    /** 清理强调元素 */
    clearEmphasis() {
        if (!this.tutorialOverlay) return;
        const markers = this.tutorialOverlay.querySelectorAll('.tutorial-emphasis-marker');
        const outlines = this.tutorialOverlay.querySelectorAll('.tutorial-emphasis-outline');
        markers.forEach(n => n.remove());
        outlines.forEach(n => n.remove());
    }
    
    /**
     * 转义HTML
     */
    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
}

