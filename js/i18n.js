/**
 * 国际化配置
 */
const i18n = {
    currentLang: 'zh-CN',
    
    translations: {
        'zh-CN': {
            // 标题和按钮
            appTitle: 'DanceNote',
            selectVideo: '选择视频',
            noVideoSelected: '未选择视频',
            clickToStart: '点击"选择视频"开始学习',
            
            // 笔记相关
            learningNotes: '学习笔记',
            importNotes: '导入',
            exportNotes: '导出',
            addNote: '+ 添加',
            captureScreen: '📷 截图',
            drawBox: '✏️ 画框',
            noNotes: '还没有笔记',
            addNoteHint: '在上方输入框快速添加笔记',
            notePlaceholder: '在此输入笔记内容，按Ctrl+Enter快速保存...',
            searchPlaceholder: '搜索笔记...',
            timeRange: '时间片段',
            startTime: '开始',
            endTime: '结束',
            endTimeError: '结束时间必须大于开始时间',
            editTime: '编辑时间',
            loopPlayback: '循环播放',
            stopLoop: '停止循环',
            onlyTimeRangeLoop: '只有时间片段笔记支持循环播放',
            tags: '标签',
            addTags: '添加标签',
            allNotes: '全部笔记',
            tagPlaceholder: '输入标签，逗号分隔',
            jumpTo: '跳转',
            jumpButton: 'GO',
            pleaseEnterTime: '请输入时间',
            
            // 控制
            playPause: '播放/暂停',
            volume: '音量',
            speed: '速度:',
            customSpeed: '自定义',
            fontSize: '字号:',
            mirror: '镜像 (M)',
            tutorialMode: '教程模式 (T)',
            fullscreen: '全屏',
            
            // 快捷键
            shortcuts: '快捷键',
            shortcutSpace: '播放/暂停',
            shortcutM: '切换镜像',
            shortcutF: '全屏',
            shortcutT: '教程模式',
            shortcutS: '截取当前画面',
            shortcutD: '绘制高亮框（需暂停）',
            shortcutC: '切换画框颜色（绘制时）',
            shortcutH: '图片高亮',
            shortcutN: '聚焦笔记输入',
            shortcutCtrlEnter: '快速保存笔记',
            shortcutEsc: '退出绘制模式',
            shortcutLeft: '后退5秒',
            shortcutRight: '前进5秒',
            shortcutUp: '音量+10%',
            shortcutDown: '音量-10%',
            shortcutNumbers: '切换播放速度',
            shortcutQuestion: '显示/隐藏快捷键',
            
            // 提示信息
            pleaseLoadVideo: '请先加载视频',
            pleaseAddContent: '请输入笔记内容、添加图片或画框',
            pleasePauseFirst: '请先暂停视频再绘制高亮框',
            enterContent: '请输入笔记内容、添加图片或画框',
            invalidVideoFile: '请选择有效的视频文件',
            switchVideoWarning: '切换视频将清除当前笔记，是否继续？\n建议先导出笔记',
            noNotesToExport: '没有笔记可以导出',
            invalidNoteFormat: '无效的笔记文件格式',
            replaceOrMerge: '是否替换当前笔记？\n点击"确定"替换，点击"取消"合并',
            importSuccess: '笔记导入成功！',
            importFailed: '导入失败：',
            markedBoxes: '已标记 {count} 个高亮框',
            autoLoadedNotes: '自动加载了 {count} 条笔记',
            folderSuggestion: '文件夹建议',
            
            // 其他
            browserNotSupport: '您的浏览器不支持视频播放。',
            expand: '展开',
            collapse: '折叠',
            delete: '删除',
            edit: '编辑',
            save: '保存',
            cancel: '取消',
            
            // 筛选器
            showFilters: '显示筛选器',
            hideFilters: '隐藏筛选器',
            
            // 添加笔记区
            showQuickAdd: '显示添加笔记区',
            hideQuickAdd: '隐藏添加笔记区',
            
            // 循环播放
            stopLoop: '停止循环播放'
        },
        
        'en-US': {
            // Titles and buttons
            appTitle: 'DanceNote',
            selectVideo: 'Select Video',
            noVideoSelected: 'No video selected',
            clickToStart: 'Click "Select Video" to start learning',
            
            // Notes
            learningNotes: 'Learning Notes',
            importNotes: 'Import',
            exportNotes: 'Export',
            addNote: '+ Add',
            captureScreen: '📷 Screenshot',
            drawBox: '✏️ Draw',
            noNotes: 'No notes yet',
            addNoteHint: 'Quickly add notes in the input above',
            notePlaceholder: 'Enter note content here, press Ctrl+Enter to save...',
            searchPlaceholder: 'Search notes...',
            timeRange: 'Time Range',
            startTime: 'Start',
            endTime: 'End',
            endTimeError: 'End time must be greater than start time',
            editTime: 'Edit Time',
            loopPlayback: 'Loop Playback',
            stopLoop: 'Stop Loop',
            onlyTimeRangeLoop: 'Only time range notes support loop playback',
            tags: 'Tags',
            addTags: 'Add Tags',
            allNotes: 'All Notes',
            tagPlaceholder: 'Enter tags, comma separated',
            jumpTo: 'Jump',
            jumpButton: 'GO',
            pleaseEnterTime: 'Please enter time',
            
            // Controls
            playPause: 'Play/Pause',
            volume: 'Volume',
            speed: 'Speed:',
            customSpeed: 'Custom',
            fontSize: 'Font:',
            mirror: 'Mirror (M)',
            tutorialMode: 'Tutorial (T)',
            fullscreen: 'Fullscreen',
            
            // Shortcuts
            shortcuts: 'Shortcuts',
            shortcutSpace: 'Play/Pause',
            shortcutM: 'Toggle Mirror',
            shortcutF: 'Fullscreen',
            shortcutT: 'Tutorial Mode',
            shortcutS: 'Capture Screenshot',
            shortcutD: 'Draw Highlight Box (pause required)',
            shortcutC: 'Change Box Color (while drawing)',
            shortcutH: 'Image Highlight',
            shortcutN: 'Focus Note Input',
            shortcutCtrlEnter: 'Quick Save Note',
            shortcutEsc: 'Exit Drawing Mode',
            shortcutLeft: 'Rewind 5s',
            shortcutRight: 'Forward 5s',
            shortcutUp: 'Volume +10%',
            shortcutDown: 'Volume -10%',
            shortcutNumbers: 'Change Playback Speed',
            shortcutQuestion: 'Show/Hide Shortcuts',
            
            // Messages
            pleaseLoadVideo: 'Please load a video first',
            pleaseAddContent: 'Please enter note content, add image, or draw box',
            pleasePauseFirst: 'Please pause the video before drawing highlight boxes',
            enterContent: 'Please enter note content, add image, or draw box',
            invalidVideoFile: 'Please select a valid video file',
            switchVideoWarning: 'Switching videos will clear current notes. Continue?\nRecommend exporting notes first',
            noNotesToExport: 'No notes to export',
            invalidNoteFormat: 'Invalid note file format',
            replaceOrMerge: 'Replace current notes?\nClick "OK" to replace, "Cancel" to merge',
            importSuccess: 'Notes imported successfully!',
            importFailed: 'Import failed: ',
            markedBoxes: 'Marked {count} highlight box(es)',
            autoLoadedNotes: 'Auto-loaded {count} note(s)',
            folderSuggestion: 'Folder Suggestion',
            
            // Others
            browserNotSupport: 'Your browser does not support video playback.',
            expand: 'Expand',
            collapse: 'Collapse',
            delete: 'Delete',
            edit: 'Edit',
            save: 'Save',
            cancel: 'Cancel',
            
            // Filters
            showFilters: 'Show Filters',
            hideFilters: 'Hide Filters',
            
            // Quick Add
            showQuickAdd: 'Show Quick Add',
            hideQuickAdd: 'Hide Quick Add',
            
            // Loop Playback
            stopLoop: 'Stop Loop'
        }
    },
    
    /**
     * 获取翻译文本
     */
    t(key, params = {}) {
        let text = this.translations[this.currentLang][key] || key;
        
        // 替换参数
        Object.keys(params).forEach(param => {
            text = text.replace(`{${param}}`, params[param]);
        });
        
        return text;
    },
    
    /**
     * 切换语言
     */
    setLang(lang) {
        if (this.translations[lang]) {
            this.currentLang = lang;
            localStorage.setItem('app-language', lang);
            return true;
        }
        return false;
    },
    
    /**
     * 初始化语言
     */
    init() {
        // 从localStorage读取语言设置
        const savedLang = localStorage.getItem('app-language');
        if (savedLang && this.translations[savedLang]) {
            this.currentLang = savedLang;
        } else {
            // 检测浏览器语言
            const browserLang = navigator.language || navigator.userLanguage;
            if (browserLang.startsWith('zh')) {
                this.currentLang = 'zh-CN';
            } else {
                this.currentLang = 'en-US';
            }
        }
    }
};

// 初始化
i18n.init();

