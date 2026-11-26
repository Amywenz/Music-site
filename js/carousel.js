// 轮播图模块 - 实现自动轮播和交互控制

class Carousel {
    constructor(target = '.carousel-container') {
        // 同时兼容「选择器字符串」和「DOM 元素」两种入参
        this.container = typeof target === 'string'
            ? document.querySelector(target)
            : target;
        if (!this.container) return;

        this.track = this.container.querySelector('.carousel-track');
        this.slides = this.container.querySelectorAll('.carousel-slide');
        this.indicators = this.container.querySelectorAll('.indicator');
        this.prevBtn = this.container.querySelector('.carousel-prev');
        this.nextBtn = this.container.querySelector('.carousel-next');
        
        this.currentIndex = 0;
        this.isAnimating = false;
        this.autoPlayInterval = null;
        this.autoPlayDelay = 5000; // 5秒自动播放

        this.init();
    }

    init() {
        // 设置初始状态
        this.showSlide(this.currentIndex);
        
        // 绑定事件
        this.bindEvents();
        
        // 开始自动播放
        this.startAutoPlay();
        
        // 添加无障碍支持
        this.setupAccessibility();
    }

    bindEvents() {
        // 上一张/下一张按钮
        if (this.prevBtn) {
            this.prevBtn.addEventListener('click', () => this.prev());
        }
        
        if (this.nextBtn) {
            this.nextBtn.addEventListener('click', () => this.next());
        }

        // 指示器点击
        this.indicators.forEach((indicator, index) => {
            indicator.addEventListener('click', () => this.goToSlide(index));
        });

        // 鼠标悬停暂停自动播放
        this.container.addEventListener('mouseenter', () => this.pauseAutoPlay());
        this.container.addEventListener('mouseleave', () => this.startAutoPlay());

        // 触摸事件支持
        this.setupTouchEvents();

        // 键盘导航
        document.addEventListener('keydown', (e) => this.handleKeydown(e));
    }

    setupTouchEvents() {
        let startX = 0;
        let endX = 0;
        const minSwipeDistance = 50;

        this.container.addEventListener('touchstart', (e) => {
            startX = e.touches[0].clientX;
            this.pauseAutoPlay();
        }, { passive: true });

        this.container.addEventListener('touchmove', (e) => {
            endX = e.touches[0].clientX;
        }, { passive: true });

        this.container.addEventListener('touchend', () => {
            const diffX = startX - endX;
            
            if (Math.abs(diffX) > minSwipeDistance) {
                if (diffX > 0) {
                    this.next();
                } else {
                    this.prev();
                }
            }
            
            this.startAutoPlay();
        }, { passive: true });
    }

    handleKeydown(e) {
        if (!this.container.contains(document.activeElement)) return;

        switch (e.key) {
            case 'ArrowLeft':
                e.preventDefault();
                this.prev();
                break;
            case 'ArrowRight':
                e.preventDefault();
                this.next();
                break;
            case 'Home':
                e.preventDefault();
                this.goToSlide(0);
                break;
            case 'End':
                e.preventDefault();
                this.goToSlide(this.slides.length - 1);
                break;
        }
    }

    setupAccessibility() {
        // 设置ARIA属性
        this.track.setAttribute('aria-live', 'polite');
        
        this.slides.forEach((slide, index) => {
            slide.setAttribute('role', 'tabpanel');
            slide.setAttribute('aria-hidden', index !== this.currentIndex);
            slide.setAttribute('aria-labelledby', `tab-${index}`);
        });

        this.indicators.forEach((indicator, index) => {
            indicator.setAttribute('id', `tab-${index}`);
            indicator.setAttribute('aria-controls', `slide-${index}`);
            indicator.setAttribute('aria-selected', index === this.currentIndex);
        });
    }

    showSlide(index) {
        if (this.isAnimating || index < 0 || index >= this.slides.length) return;

        this.isAnimating = true;

        // 隐藏当前幻灯片
        this.slides[this.currentIndex].classList.remove('active');
        this.slides[this.currentIndex].setAttribute('aria-hidden', 'true');
        
        this.indicators[this.currentIndex].classList.remove('active');
        this.indicators[this.currentIndex].setAttribute('aria-selected', 'false');

        // 显示新幻灯片
        this.currentIndex = index;
        this.slides[this.currentIndex].classList.add('active');
        this.slides[this.currentIndex].setAttribute('aria-hidden', 'false');
        
        this.indicators[this.currentIndex].classList.add('active');
        this.indicators[this.currentIndex].setAttribute('aria-selected', 'true');

        // 更新URL哈希（可选）
        this.updateURLHash();

        // 动画完成后重置状态
        setTimeout(() => {
            this.isAnimating = false;
        }, 500);
    }

    next() {
        const nextIndex = (this.currentIndex + 1) % this.slides.length;
        this.goToSlide(nextIndex);
    }

    prev() {
        const prevIndex = (this.currentIndex - 1 + this.slides.length) % this.slides.length;
        this.goToSlide(prevIndex);
    }

    goToSlide(index) {
        if (index === this.currentIndex || this.isAnimating) return;
        this.showSlide(index);
    }

    startAutoPlay() {
        this.stopAutoPlay();
        this.autoPlayInterval = setInterval(() => {
            this.next();
        }, this.autoPlayDelay);
    }

    pauseAutoPlay() {
        this.stopAutoPlay();
    }

    stopAutoPlay() {
        if (this.autoPlayInterval) {
            clearInterval(this.autoPlayInterval);
            this.autoPlayInterval = null;
        }
    }

    updateURLHash() {
        // 可以根据需要更新URL哈希
        // window.location.hash = `slide-${this.currentIndex + 1}`;
    }

    // 公共方法
    destroy() {
        this.stopAutoPlay();
        
        // 移除事件监听器
        this.container.removeEventListener('mouseenter', () => this.pauseAutoPlay());
        this.container.removeEventListener('mouseleave', () => this.startAutoPlay());
        
        if (this.prevBtn) {
            this.prevBtn.removeEventListener('click', () => this.prev());
        }
        
        if (this.nextBtn) {
            this.nextBtn.removeEventListener('click', () => this.next());
        }

        this.indicators.forEach((indicator, index) => {
            indicator.removeEventListener('click', () => this.goToSlide(index));
        });

        document.removeEventListener('keydown', (e) => this.handleKeydown(e));
    }
}

// 初始化所有轮播图（同一容器只初始化一次）
const carouselInstances = [];

document.addEventListener('DOMContentLoaded', () => {
    const containers = document.querySelectorAll('.carousel-container');
    containers.forEach(container => {
        if (container.dataset.carouselReady === 'true') return;
        container.dataset.carouselReady = 'true';
        carouselInstances.push(new Carousel(container));
    });
});

// 导出Carousel类和实例，供 main.js 复用，避免重复初始化导致定时器叠加
window.Carousel = Carousel;
window.carouselInstances = carouselInstances;