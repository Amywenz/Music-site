// 主程序模块 - 协调各个模块并处理全局逻辑

class MusicApp {
    constructor() {
        this.modules = {};
        this.isInitialized = false;
        
        this.init();
    }

    async init() {
        try {
            // 等待DOM完全加载
            if (document.readyState === 'loading') {
                document.addEventListener('DOMContentLoaded', () => this.initializeApp());
            } else {
                this.initializeApp();
            }
        } catch (error) {
            console.error('应用初始化失败:', error);
            this.showFatalError();
        }
    }

    initializeApp() {
        if (this.isInitialized) return;

        // 初始化各个模块
        this.initializeModules();
        
        // 首屏元素淡入（必须在模块渲染卡片之后执行）
        this.refreshReveal();
        
        // 设置全局事件监听
        this.setupGlobalEvents();
        
        // 性能监控
        this.setupPerformanceMonitoring();
        
        // 错误处理
        this.setupErrorHandling();
        
        this.isInitialized = true;
        
        console.log('音乐应用初始化完成');
    }

    initializeModules() {
        // 模块初始化顺序很重要
        // 轮播图已由 carousel.js 在 DOMContentLoaded 时初始化，这里只复用实例
        this.modules = {
            utils: window.utils,
            carousel: (window.carouselInstances && window.carouselInstances[0]) || null,
            search: window.searchManager,
            player: window.musicPlayer
        };

        // 检查模块是否正常加载
        this.validateModules();
    }

    validateModules() {
        const requiredModules = ['utils', 'search', 'player'];
        const missingModules = requiredModules.filter(mod => !this.modules[mod]);
        
        if (missingModules.length > 0) {
            console.warn('缺少必要的模块:', missingModules);
            this.showModuleError(missingModules);
        }
    }

    setupGlobalEvents() {
        // 窗口调整大小事件 - 使用节流优化性能
        const throttledResize = utils.throttle(() => {
            this.handleResize();
        }, 250);

        window.addEventListener('resize', throttledResize);

        // 页面可见性变化
        document.addEventListener('visibilitychange', () => {
            this.handleVisibilityChange();
        });

        // 网络状态变化
        window.addEventListener('online', () => {
            this.handleOnlineStatusChange(true);
        });

        window.addEventListener('offline', () => {
            this.handleOnlineStatusChange(false);
        });

        // 滚动事件 - 用于实现滚动特效
        const throttledScroll = utils.throttle(() => {
            this.handleScroll();
        }, 100);

        window.addEventListener('scroll', throttledScroll);

        // 导航菜单切换
        this.setupNavigation();
    }

    setupNavigation() {
        const navToggle = document.querySelector('.nav-toggle');
        const navMenu = document.querySelector('.nav-menu');

        if (navToggle && navMenu) {
            navToggle.addEventListener('click', () => {
                const isExpanded = navToggle.getAttribute('aria-expanded') === 'true';
                navToggle.setAttribute('aria-expanded', !isExpanded);
                navToggle.classList.toggle('active');
                navMenu.classList.toggle('active');
            });

            // 点击菜单项后关闭移动端菜单
            navMenu.addEventListener('click', (e) => {
                if (e.target.tagName === 'A') {
                    navToggle.setAttribute('aria-expanded', 'false');
                    navToggle.classList.remove('active');
                    navMenu.classList.remove('active');
                }
            });
        }

        // 平滑滚动到锚点
        this.setupSmoothScrolling();
    }

    setupSmoothScrolling() {
        document.querySelectorAll('a[href^="#"]').forEach(anchor => {
            anchor.addEventListener('click', function (e) {
                e.preventDefault();
                
                const targetId = this.getAttribute('href');
                if (targetId === '#') return;
                
                const targetElement = document.querySelector(targetId);
                if (targetElement) {
                    utils.smoothScrollTo(targetId, {
                        behavior: 'smooth',
                        block: 'start'
                    });
                }
            });
        });
    }

    handleResize() {
        // 响应式布局调整
        this.updateLayoutForScreenSize();
        
        // 通知各个模块窗口大小变化
        this.notifyModules('resize');
    }

    handleVisibilityChange() {
        const isVisible = !document.hidden;
        
        if (isVisible) {
            // 页面变为可见
            this.onPageVisible();
        } else {
            // 页面变为隐藏
            this.onPageHidden();
        }
    }

    handleOnlineStatusChange(isOnline) {
        if (isOnline) {
            this.showOnlineStatus('网络连接已恢复');
            this.syncData();
        } else {
            this.showOnlineStatus('网络连接已断开，部分功能受限');
        }
    }

    handleScroll() {
        // 导航栏滚动特效（元素淡入交给 IntersectionObserver，避免在滚动里做同步布局计算）
        this.updateNavbarOnScroll();
    }

    updateNavbarOnScroll() {
        const navbar = document.querySelector('.navbar');
        if (!navbar) return;

        const scrollY = window.scrollY;
        
        if (scrollY > 100) {
            navbar.style.background = 'rgba(24, 24, 24, 0.98)';
            navbar.style.backdropFilter = 'blur(20px)';
        } else {
            navbar.style.background = 'rgba(24, 24, 24, 0.95)';
            navbar.style.backdropFilter = 'blur(10px)';
        }
    }

    animateElementsOnScroll() {
        // 兼容旧调用：改为交给 IntersectionObserver 处理
        this.refreshReveal();
    }

    /**
     * 初始化滚动淡入观察器
     * 注意：元素默认可见，只有被观察时才加上 .reveal-init 隐藏，
     * 因此即使观察器未触发、JS 报错或浏览器不支持，内容也不会消失
     */
    setupRevealObserver() {
        if (this.revealObserver || !('IntersectionObserver' in window)) return;

        this.revealObserver = new IntersectionObserver((entries, observer) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('reveal-in');
                    observer.unobserve(entry.target);
                }
            });
        }, {
            // 任意像素进入视口就触发，避免「刚好差一点」导致元素一直隐藏
            threshold: 0,
            rootMargin: '0px 0px -20px 0px'
        });
    }

    /**
     * 让新渲染的元素（含搜索结果的卡片）接入淡入动画
     */
    refreshReveal() {
        const elements = document.querySelectorAll('.music-card, .genre-card');
        if (!elements.length) return;

        if (!('IntersectionObserver' in window)) return; // 不支持则保持默认可见

        this.setupRevealObserver();

        const viewportHeight = window.innerHeight;

        elements.forEach(element => {
            if (element.classList.contains('reveal-init') ||
                element.classList.contains('reveal-in')) return;

            const rect = element.getBoundingClientRect();

            // 已在首屏（或滚动位置之上）的元素直接显示，保证首屏永远不空白
            if (rect.top < viewportHeight) {
                element.classList.add('reveal-in');
                return;
            }

            element.classList.add('reveal-init');
            this.revealObserver.observe(element);
        });
    }

    updateLayoutForScreenSize() {
        const width = window.innerWidth;
        
        // 根据屏幕尺寸调整布局
        if (width < 768) {
            document.body.classList.add('mobile-layout');
            document.body.classList.remove('tablet-layout', 'desktop-layout');
        } else if (width < 1024) {
            document.body.classList.add('tablet-layout');
            document.body.classList.remove('mobile-layout', 'desktop-layout');
        } else {
            document.body.classList.add('desktop-layout');
            document.body.classList.remove('mobile-layout', 'tablet-layout');
        }
    }

    onPageVisible() {
        // 页面重新可见时的处理
        console.log('页面变为可见');
        
        // 恢复音频播放（如果之前正在播放）
        if (this.modules.player && this.modules.player.isPlaying) {
            this.modules.player.play().catch(console.error);
        }
    }

    onPageHidden() {
        // 页面隐藏时的处理
        console.log('页面变为隐藏');
        
        // 暂停音频播放以节省资源
        if (this.modules.player && this.modules.player.isPlaying) {
            this.modules.player.pause();
        }
    }

    showOnlineStatus(message) {
        // 创建网络状态提示
        this.showToast(message, 'info', 3000);
    }

    syncData() {
        // 网络恢复后同步数据
        if (this.modules.search) {
            // 可以在这里添加数据同步逻辑
        }
    }

    notifyModules(event, data) {
        // 通知所有模块特定事件
        Object.values(this.modules).forEach(module => {
            if (module && typeof module.onAppEvent === 'function') {
                module.onAppEvent(event, data);
            }
        });
    }

    setupPerformanceMonitoring() {
        // 性能监控
        if ('performance' in window) {
            window.addEventListener('load', () => {
                const loadTime = performance.timing.loadEventEnd - performance.timing.navigationStart;
                console.log(`页面加载时间: ${loadTime}ms`);
                
                // 可以在这里发送性能数据到分析服务
                this.trackPerformance(loadTime);
            });
        }
    }

    setupErrorHandling() {
        // 全局错误处理
        window.addEventListener('error', (e) => {
            this.handleGlobalError(e.error || e);
        });

        window.addEventListener('unhandledrejection', (e) => {
            this.handlePromiseRejection(e.reason);
        });
    }

    handleGlobalError(error) {
        console.error('全局错误:', error);
        
        // 生产环境中可以发送错误报告
        this.reportError(error);
        
        // 对用户显示友好错误信息
        if (!this.isDevelopment()) {
            this.showFriendlyError();
        }
    }

    handlePromiseRejection(reason) {
        console.error('未处理的Promise拒绝:', reason);
        this.reportError(reason);
    }

    reportError(error) {
        // 在实际应用中，这里可以发送错误报告到监控服务
        const errorInfo = {
            message: error.message,
            stack: error.stack,
            timestamp: new Date().toISOString(),
            url: window.location.href,
            userAgent: navigator.userAgent
        };
        
        console.log('错误报告:', errorInfo);
    }

    showFatalError() {
        // 显示致命错误页面
        document.body.innerHTML = `
            <div style="display: flex; justify-content: center; align-items: center; height: 100vh; background: #121212; color: white; text-align: center;">
                <div>
                    <h1>😔 应用加载失败</h1>
                    <p>请刷新页面重试，或检查网络连接</p>
                    <button onclick="location.reload()" style="background: #1db954; border: none; padding: 10px 20px; border-radius: 5px; color: white; cursor: pointer;">
                        刷新页面
                    </button>
                </div>
            </div>
        `;
    }

    showModuleError(missingModules) {
        console.warn('模块加载问题:', missingModules);
        // 可以在这里显示模块加载警告
    }

    showFriendlyError() {
        this.showToast('发生了一些错误，请刷新页面重试', 'error', 5000);
    }

    showToast(message, type = 'info', duration = 3000) {
        // 创建简单的toast提示
        const toast = document.createElement('div');
        toast.className = `toast toast-${type}`;
        toast.textContent = message;
        toast.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: ${type === 'error' ? '#ff4444' : type === 'success' ? '#1db954' : '#333'};
            color: white;
            padding: 12px 20px;
            border-radius: 4px;
            z-index: 10000;
            animation: slideIn 0.3s ease;
        `;

        document.body.appendChild(toast);

        setTimeout(() => {
            toast.style.animation = 'slideOut 0.3s ease';
            setTimeout(() => {
                if (toast.parentNode) {
                    toast.parentNode.removeChild(toast);
                }
            }, 300);
        }, duration);
    }

    trackPerformance(loadTime) {
        // 跟踪性能指标
        const perfData = {
            loadTime,
            timestamp: new Date().toISOString(),
            userAgent: navigator.userAgent
        };
        
        utils.storage.set('performanceMetrics', [
            ...(utils.storage.get('performanceMetrics', [])),
            perfData
        ].slice(-10)); // 只保留最近10条记录
    }

    isDevelopment() {
        return window.location.hostname === 'localhost' || 
               window.location.hostname === '127.0.0.1';
    }

    // 公共API
    getModule(name) {
        return this.modules[name];
    }

    getAppState() {
        return {
            isInitialized: this.isInitialized,
            modules: Object.keys(this.modules),
            online: utils.isOnline(),
            visibility: !document.hidden
        };
    }
}

// 添加CSS动画
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from { transform: translateX(100%); opacity: 0; }
        to { transform: translateX(0); opacity: 1; }
    }
    
    @keyframes slideOut {
        from { transform: translateX(0); opacity: 1; }
        to { transform: translateX(100%); opacity: 0; }
    }
    
    /* 默认可见：只有 JS 主动加上 .reveal-init 的元素才会隐藏并等待淡入 */
    .reveal-init {
        opacity: 0;
        transform: translateY(20px);
    }
    
    .reveal-in {
        opacity: 1;
        transform: translateY(0);
        transition: opacity 0.6s ease, transform 0.6s ease;
    }
`;
document.head.appendChild(style);

// 启动应用
window.musicApp = new MusicApp();