// 演示数据文件 - 用于开发和测试

/**
 * 生成模拟音乐数据
 * @returns {Array} 音乐数据数组
 */
function generateDemoMusicData() {
    return [
        {
            id: '1',
            title: '夜曲',
            artist: '周杰伦',
            genre: '流行',
            duration: 240,
            image: 'https://picsum.photos/300/200?random=1',
            description: '经典华语流行歌曲，旋律优美动人'
        },
        {
            id: '2',
            title: '海阔天空',
            artist: 'Beyond',
            genre: '摇滚',
            duration: 320,
            image: 'https://picsum.photos/300/200?random=2',
            description: '香港摇滚乐队Beyond的代表作'
        },
        {
            id: '3',
            title: '稻香',
            artist: '周杰伦',
            genre: '流行',
            duration: 280,
            image: 'https://picsum.photos/300/200?random=3',
            description: '充满乡村风情的温馨歌曲'
        },
        {
            id: '4',
            title: '光辉岁月',
            artist: 'Beyond',
            genre: '摇滚',
            duration: 300,
            image: 'https://picsum.photos/300/200?random=4',
            description: '激励人心的经典摇滚作品'
        },
        {
            id: '5',
            title: '青花瓷',
            artist: '周杰伦',
            genre: '中国风',
            duration: 260,
            image: 'https://picsum.photos/300/200?random=5',
            description: '中国风音乐的代表作品'
        },
        {
            id: '6',
            title: '月亮代表我的心',
            artist: '邓丽君',
            genre: '经典',
            duration: 200,
            image: 'https://picsum.photos/300/200?random=6',
            description: '华语经典情歌，永恒传唱'
        },
        {
            id: '7',
            title: '双截棍',
            artist: '周杰伦',
            genre: '流行',
            duration: 220,
            image: 'https://picsum.photos/300/200?random=7',
            description: '融合中国功夫元素的创新作品'
        },
        {
            id: '8',
            title: '真的爱你',
            artist: 'Beyond',
            genre: '摇滚',
            duration: 280,
            image: 'https://picsum.photos/300/200?random=8',
            description: '表达真挚情感的摇滚情歌'
        },
        {
            id: '9',
            title: '七里香',
            artist: '周杰伦',
            genre: '流行',
            duration: 250,
            image: 'https://picsum.photos/300/200?random=9',
            description: '充满诗意的浪漫情歌'
        },
        {
            id: '10',
            title: '喜欢你',
            artist: 'Beyond',
            genre: '摇滚',
            duration: 240,
            image: 'https://picsum.photos/300/200?random=10',
            description: '简单真挚的摇滚表白歌曲'
        },
        {
            id: '11',
            title: '简单爱',
            artist: '周杰伦',
            genre: '流行',
            duration: 230,
            image: 'https://picsum.photos/300/200?random=11',
            description: '纯真美好的青春恋曲'
        },
        {
            id: '12',
            title: '大地',
            artist: 'Beyond',
            genre: '摇滚',
            duration: 310,
            image: 'https://picsum.photos/300/200?random=12',
            description: '表达家国情怀的摇滚力作'
        }
    ];
}

/**
 * 生成音乐流派数据
 * @returns {Array} 流派数据数组
 */
function generateGenreData() {
    return [
        {
            id: 'pop',
            name: '流行',
            icon: '🎤',
            description: '当下最热门的音乐风格',
            color: '#FF6B6B'
        },
        {
            id: 'rock',
            name: '摇滚',
            icon: '🎸',
            description: '力量与激情的音乐表达',
            color: '#4ECDC4'
        },
        {
            id: 'electronic',
            name: '电子',
            icon: '🎹',
            description: '科技与节奏的完美结合',
            color: '#FFD93D'
        },
        {
            id: 'classical',
            name: '古典',
            icon: '🎻',
            description: '永恒的音乐艺术经典',
            color: '#6BCF7F'
        },
        {
            id: 'jazz',
            name: '爵士',
            icon: '🎷',
            description: '即兴与韵律的自由演绎',
            color: '#A78BFA'
        },
        {
            id: 'hiphop',
            name: '嘻哈',
            icon: '🎧',
            description: '节奏与押韵的街头艺术',
            color: '#FB923C'
        },
        {
            id: 'country',
            name: '乡村',
            icon: '🤠',
            description: '质朴真诚的美国乡村音乐',
            color: '#F472B6'
        },
        {
            id: 'chinese',
            name: '中国风',
            icon: '🎎',
            description: '融合中国传统元素的现代音乐',
            color: '#60A5FA'
        }
    ];
}

/**
 * 生成播放列表数据
 * @returns {Array} 播放列表数组
 */
function generatePlaylistData() {
    return [
        {
            id: 'pl1',
            name: '周杰伦精选',
            description: '亚洲天王周杰伦经典作品合集',
            coverImage: 'https://picsum.photos/300/300?random=101',
            tracks: ['1', '3', '5', '7', '9', '11'],
            creator: '官方推荐',
            duration: 1480,
            trackCount: 6
        },
        {
            id: 'pl2',
            name: 'Beyond经典',
            description: '香港传奇乐队Beyond不朽之作',
            coverImage: 'https://picsum.photos/300/300?random=102',
            tracks: ['2', '4', '8', '10', '12'],
            creator: '经典回顾',
            duration: 1450,
            trackCount: 5
        },
        {
            id: 'pl3',
            name: '华语金曲',
            description: '跨越时代的华语音乐经典',
            coverImage: 'https://picsum.photos/300/300?random=103',
            tracks: ['1', '2', '5', '6', '9'],
            creator: '怀旧精选',
            duration: 1320,
            trackCount: 5
        },
        {
            id: 'pl4',
            name: '摇滚力量',
            description: '充满激情与力量的摇滚音乐',
            coverImage: 'https://picsum.photos/300/300?random=104',
            tracks: ['2', '4', '8', '10', '12'],
            creator: '摇滚乐迷',
            duration: 1450,
            trackCount: 5
        }
    ];
}

/**
 * 生成用户数据
 * @returns {Object} 用户数据对象
 */
function generateUserData() {
    return {
        id: 'user001',
        username: '音乐爱好者',
        avatar: 'https://picsum.photos/100/100?random=201',
        favoriteGenres: ['pop', 'rock', 'chinese'],
        recentlyPlayed: ['1', '3', '5', '2'],
        createdPlaylists: ['pl1', 'pl3'],
        followers: 128,
        following: 56
    };
}

// 导出数据生成函数
window.demoData = {
    generateDemoMusicData,
    generateGenreData,
    generatePlaylistData,
    generateUserData
};

// 如果直接引入此文件，可以立即生成数据
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        generateDemoMusicData,
        generateGenreData,
        generatePlaylistData,
        generateUserData
    };
}