// 工具函数模块 - 性能优化和辅助功能

/**
 * 防抖函数 - 减少高频触发事件的执行频率
 * @param {Function} func - 要防抖的函数
 * @param {number} delay - 延迟时间(毫秒)
 * @returns {Function} 防抖后的函数
 */
function debounce(func, delay = 300) {
    let timeoutId;
    return function (...args) {
        clearTimeout(timeoutId);
        timeoutId = setTimeout(() => func.apply(this, args), delay);
    };
}

/**
 * 节流函数 - 保证函数在一定时间内只执行一次
 * @param {Function} func - 要节流的函数
 * @param {number} delay - 延迟时间(毫秒)
 * @returns {Function} 节流后的函数
 */
function throttle(func, delay = 300) {
    let lastCall = 0;
    return function (...args) {
        const now = Date.now();
        if (now - lastCall >= delay) {
            lastCall = now;
            func.apply(this, args);
        }
    };
}

/**
 * 图片懒加载实现
 * @param {string} selector - 图片选择器
 */
function lazyLoadImages(selector = '.lazy-image') {
    const images = document.querySelectorAll(selector);
    
    const imageObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const img = entry.target;
                img.src = img.dataset.src;
                img.classList.add('loaded');
                observer.unobserve(img);
            }
        });
    });

    images.forEach(img => imageObserver.observe(img));
}

/**
 * 本地存储工具函数
 */
const storage = {
    /**
     * 设置本地存储
     * @param {string} key - 存储键名
     * @param {any} value - 存储值
     */
    set(key, value) {
        try {
            localStorage.setItem(key, JSON.stringify(value));
        } catch (error) {
            console.warn('本地存储失败:', error);
        }
    },

    /**
     * 获取本地存储
     * @param {string} key - 存储键名
     * @param {any} defaultValue - 默认值
     * @returns {any} 存储的值或默认值
     */
    get(key, defaultValue = null) {
        try {
            const item = localStorage.getItem(key);
            return item ? JSON.parse(item) : defaultValue;
        } catch (error) {
            console.warn('本地存储读取失败:', error);
            return defaultValue;
        }
    },

    /**
     * 移除本地存储
     * @param {string} key - 存储键名
     */
    remove(key) {
        try {
            localStorage.removeItem(key);
        } catch (error) {
            console.warn('本地存储移除失败:', error);
        }
    }
};

/**
 * 格式化时间
 * @param {number} seconds - 秒数
 * @returns {string} 格式化后的时间
 */
function formatTime(seconds) {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
}

/**
 * 生成随机ID
 * @param {number} length - ID长度
 * @returns {string} 随机ID
 */
function generateId(length = 8) {
    return Math.random().toString(36).substr(2, length);
}

/**
 * 检测设备类型
 * @returns {Object} 设备信息
 */
function detectDevice() {
    const ua = navigator.userAgent;
    return {
        isMobile: /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(ua),
        isTablet: /iPad|Android/i.test(ua) && !/Mobile/i.test(ua),
        isDesktop: !/Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(ua)
    };
}

/**
 * 平滑滚动到元素
 * @param {string} selector - 选择器
 * @param {Object} options - 滚动选项
 */
function smoothScrollTo(selector, options = {}) {
    const element = document.querySelector(selector);
    if (element) {
        element.scrollIntoView({
            behavior: 'smooth',
            block: 'start',
            ...options
        });
    }
}

/**
 * 复制文本到剪贴板
 * @param {string} text - 要复制的文本
 * @returns {Promise<boolean>} 是否复制成功
 */
async function copyToClipboard(text) {
    try {
        await navigator.clipboard.writeText(text);
        return true;
    } catch (error) {
        // 降级方案
        const textArea = document.createElement('textarea');
        textArea.value = text;
        document.body.appendChild(textArea);
        textArea.select();
        const result = document.execCommand('copy');
        document.body.removeChild(textArea);
        return result;
    }
}

/**
 * 检测网络状态
 * @returns {boolean} 是否在线
 */
function isOnline() {
    return navigator.onLine;
}

// 导出工具函数
window.utils = {
    debounce,
    throttle,
    lazyLoadImages,
    storage,
    formatTime,
    generateId,
    detectDevice,
    smoothScrollTo,
    copyToClipboard,
    isOnline
};