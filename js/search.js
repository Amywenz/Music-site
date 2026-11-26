// 搜索模块 - 实现搜索功能和结果展示

class SearchManager {
    constructor() {
        this.searchInput = document.getElementById('search-input');
        this.searchBtn = document.querySelector('.search-btn');
        this.musicGrid = document.querySelector('.music-grid');
        
        this.searchResults = [];
        this.currentQuery = '';
        this.isSearching = false;

        this.init();
    }

    init() {
        this.bindEvents();
        this.loadInitialData();
    }

    bindEvents() {
        // 搜索输入框事件
        if (this.searchInput) {
            // 防抖搜索
            const debouncedSearch = utils.debounce((query) => {
                this.performSearch(query);
            }, 500);

            this.searchInput.addEventListener('input', (e) => {
                const query = e.target.value.trim();
                this.currentQuery = query;
                
                if (query.length >= 2) {
                    debouncedSearch(query);
                } else if (query.length === 0) {
                    this.clearSearch();
                }
            });

            // 回车搜索
            this.searchInput.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') {
                    e.preventDefault();
                    this.performSearch(this.currentQuery);
                }
            });
        }

        // 搜索按钮事件
        if (this.searchBtn) {
            this.searchBtn.addEventListener('click', () => {
                this.performSearch(this.currentQuery);
            });
        }

        // 事件委托处理音乐卡片点击
        if (this.musicGrid) {
            this.musicGrid.addEventListener('click', (e) => {
                const musicCard = e.target.closest('.music-card');
                if (musicCard) {
                    this.handleMusicCardClick(musicCard);
                }
            });
        }
    }

    async loadInitialData() {
        try {
            // 模拟加载初始数据
            const mockData = this.generateMockData();
            this.displayMusicCards(mockData);
            
            // 存储到本地缓存
            utils.storage.set('initialMusicData', mockData);
        } catch (error) {
            console.error('加载初始数据失败:', error);
            this.showError('加载数据失败，请刷新页面重试');
        }
    }

    async performSearch(query) {
        if (this.isSearching) return;
        
        this.isSearching = true;
        this.showLoading();

        try {
            // 模拟API调用延迟
            await new Promise(resolve => setTimeout(resolve, 800));
            
            // 模拟搜索逻辑
            const results = this.simulateSearch(query);
            this.searchResults = results;
            
            this.displaySearchResults(results, query);
            
            // 存储搜索历史
            this.saveSearchHistory(query);
            
        } catch (error) {
            console.error('搜索失败:', error);
            this.showError('搜索失败，请检查网络连接');
        } finally {
            this.isSearching = false;
            this.hideLoading();
        }
    }

    simulateSearch(query) {
        const allData = utils.storage.get('initialMusicData') || this.generateMockData();
        
        if (!query) return allData;

        const lowerQuery = query.toLowerCase();
        
        return allData.filter(item => 
            item.title.toLowerCase().includes(lowerQuery) ||
            item.artist.toLowerCase().includes(lowerQuery) ||
            item.genre.toLowerCase().includes(lowerQuery)
        );
    }

    displaySearchResults(results, query) {
        if (!this.musicGrid) return;

        if (results.length === 0) {
            this.showNoResults(query);
        } else {
            this.displayMusicCards(results);
            this.updateSearchStats(results.length, query);
        }
    }

    displayMusicCards(musicData) {
        if (!this.musicGrid) return;

        // 记录当前渲染的列表，播放时作为播放列表传给播放器（支持上一首/下一首）
        this.currentList = musicData;
        this.musicGrid.innerHTML = musicData.map(music => `
            <div class="music-card" role="listitem" data-music-id="${music.id}">
                <img src="${music.image}" alt="${music.title} - ${music.artist}" 
                     class="lazy-image" data-src="${music.image}">
                <div class="music-info">
                    <h3>${this.highlightText(music.title, this.currentQuery)}</h3>
                    <p class="artist">${music.artist}</p>
                    <p class="genre">${music.genre}</p>
                    <p class="duration">${utils.formatTime(music.duration)}</p>
                </div>
                <button class="play-btn" aria-label="播放 ${music.title}">
                    <i class="iconfont icon-play"></i>
                </button>
            </div>
        `).join('');

        // 初始化图片懒加载
        utils.lazyLoadImages();

        // 搜索结果重新渲染后，重新接入淡入动画
        if (window.musicApp && typeof window.musicApp.refreshReveal === 'function') {
            window.musicApp.refreshReveal();
        }
    }

    highlightText(text, query) {
        if (!query) return text;
        
        const regex = new RegExp(`(${this.escapeRegex(query)})`, 'gi');
        return text.replace(regex, '<mark>$1</mark>');
    }

    escapeRegex(string) {
        return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    }

    showNoResults(query) {
        this.musicGrid.innerHTML = `
            <div class="no-results" style="grid-column: 1 / -1; text-align: center; padding: 3rem;">
                <div style="font-size: 4rem; margin-bottom: 1rem;">🔍</div>
                <h3>未找到相关结果</h3>
                <p>没有找到与"${query}"相关的音乐</p>
                <button class="cta-button" onclick="searchManager.clearSearch()">显示全部音乐</button>
            </div>
        `;
    }

    updateSearchStats(count, query) {
        // 可以在这里添加搜索统计信息显示
        console.log(`找到 ${count} 个与"${query}"相关的结果`);
    }

    handleMusicCardClick(card) {
        const musicId = card.dataset.musicId;
        const musicData = this.searchResults.find(m => m.id === musicId) || 
                         utils.storage.get('initialMusicData', []).find(m => m.id === musicId);
        
        if (musicData) {
            // 触发音乐播放（同时传入当前列表，支持上一首/下一首）
            if (window.musicPlayer) {
                window.musicPlayer.playMusic(musicData, this.currentList || [musicData]);
            }
            
            // 添加点击反馈
            this.animateCardClick(card);
        }
    }

    animateCardClick(card) {
        card.style.transform = 'scale(0.95)';
        setTimeout(() => {
            card.style.transform = '';
        }, 150);
    }

    clearSearch() {
        if (this.searchInput) {
            this.searchInput.value = '';
        }
        this.currentQuery = '';
        this.loadInitialData();
    }

    showLoading() {
        if (this.musicGrid) {
            this.musicGrid.classList.add('loading');
        }
    }

    hideLoading() {
        if (this.musicGrid) {
            this.musicGrid.classList.remove('loading');
        }
    }

    showError(message) {
        // 可以在这里添加错误提示UI
        console.error('搜索错误:', message);
    }

    saveSearchHistory(query) {
        if (!query) return;
        
        const history = utils.storage.get('searchHistory', []);
        const newHistory = [query, ...history.filter(item => item !== query)].slice(0, 10);
        utils.storage.set('searchHistory', newHistory);
    }

    generateMockData() {
        return [
            {
                id: '1',
                title: '夜曲',
                artist: '周杰伦',
                genre: '流行',
                duration: 240,
                image: 'https://picsum.photos/300/200?random=1'
            },
            {
                id: '2',
                title: '海阔天空',
                artist: 'Beyond',
                genre: '摇滚',
                duration: 320,
                image: 'https://picsum.photos/300/200?random=2'
            },
            {
                id: '3',
                title: '稻香',
                artist: '周杰伦',
                genre: '流行',
                duration: 280,
                image: 'https://picsum.photos/300/200?random=3'
            },
            {
                id: '4',
                title: '光辉岁月',
                artist: 'Beyond',
                genre: '摇滚',
                duration: 300,
                image: 'https://picsum.photos/300/200?random=4'
            },
            {
                id: '5',
                title: '青花瓷',
                artist: '周杰伦',
                genre: '中国风',
                duration: 260,
                image: 'https://picsum.photos/300/200?random=5'
            },
            {
                id: '6',
                title: '月亮代表我的心',
                artist: '邓丽君',
                genre: '经典',
                duration: 200,
                image: 'https://picsum.photos/300/200?random=6'
            }
        ];
    }
}

// 初始化搜索管理器
document.addEventListener('DOMContentLoaded', () => {
    window.searchManager = new SearchManager();
});