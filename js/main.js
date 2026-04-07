// 数据存储
let portfolioData = {
    profile: {},
    fundamental: [],
    works: []
};

// 初始化
document.addEventListener('DOMContentLoaded', async () => {
    await loadData();
    renderProfile();
    renderFundamental();
    renderWorks();
    setupNavigation();
    setupSearch();
});

// 加载数据
async function loadData() {
    try {
        const response = await fetch('data/content.json');
        portfolioData = await response.json();
    } catch (error) {
        console.error('加载数据失败:', error);
        // 使用默认数据
        portfolioData = {
            profile: {
                name: '梁欣',
                title: 'AI builder',
                bio: '',
                avatar: 'pic/微信图片_20260403181423_437_10.jpg',
                github: 'https://github.com/Lexiovo',
                email: 'mailto:lexi_12122024@126.com'
            },
            fundamental: [],
            works: []
        };
    }
}

// 渲染个人信息
function renderProfile() {
    const profile = portfolioData.profile;

    document.getElementById('profile-name').textContent = profile.name || '你的名字';
    document.getElementById('profile-title').textContent = profile.title || 'AI 产品经理';

    const bioEl = document.getElementById('profile-bio');
    if (profile.bio) {
        bioEl.textContent = profile.bio;
        bioEl.style.display = 'block';
    } else {
        bioEl.style.display = 'none';
    }

    // 设置链接
    const githubLink = document.getElementById('link-github');
    const emailLink = document.getElementById('link-email');

    if (githubLink && profile.github) {
        githubLink.href = profile.github;
        githubLink.style.display = 'inline';
    } else if (githubLink) {
        githubLink.style.display = 'none';
    }

    if (emailLink && profile.email) {
        emailLink.href = profile.email.startsWith('mailto:') ? profile.email : `mailto:${profile.email}`;
        emailLink.style.display = 'inline';
    } else if (emailLink) {
        emailLink.style.display = 'none';
    }
}

// 渲染 Fundamental
function renderFundamental(searchTerm = '') {
    const container = document.getElementById('fundamental-grid');
    const emptyState = document.getElementById('fundamental-empty');

    let items = portfolioData.fundamental || [];

    // 搜索过滤
    if (searchTerm) {
        const term = searchTerm.toLowerCase();
        items = items.filter(item =>
            (item.title && item.title.toLowerCase().includes(term)) ||
            (item.notes && item.notes.toLowerCase().includes(term))
        );
    }

    // 显示/隐藏空状态
    if (items.length === 0) {
        container.innerHTML = '';
        emptyState.style.display = 'block';
        return;
    }
    emptyState.style.display = 'none';

    // 渲染卡片
    container.innerHTML = items.map((item, index) => `
        <div class="card" data-index="${index}" data-section="fundamental">
            <div class="card-header">
                <div class="card-main">
                    <div class="card-title">${escapeHtml(item.title || '未命名')}</div>
                    <a href="${escapeHtml(item.url || '#')}" class="card-url" target="_blank" rel="noopener noreferrer">
                        ${escapeHtml(item.url || '#')}
                    </a>
                </div>
                <button class="card-toggle" aria-expanded="false" aria-label="展开详情">
                    <span>展开</span>
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                        <polyline points="6 9 12 15 18 9"></polyline>
                    </svg>
                </button>
            </div>
            <div class="card-body">
                <div class="card-meta">
                    <span class="card-meta-label">学习时长：</span>${escapeHtml(item.duration || '未记录')}
                </div>
                <div class="card-notes">
                    <p class="card-meta-label">学习心得：</p>
                    ${formatNotes(item.notes)}
                </div>
            </div>
        </div>
    `).join('');

    // 绑定展开/收起事件
    bindToggleEvents(container);
}

// 渲染 Works
function renderWorks(searchTerm = '') {
    const container = document.getElementById('works-grid');
    const emptyState = document.getElementById('works-empty');

    let items = portfolioData.works || [];

    // 搜索过滤
    if (searchTerm) {
        const term = searchTerm.toLowerCase();
        items = items.filter(item =>
            (item.name && item.name.toLowerCase().includes(term)) ||
            (item.description && item.description.toLowerCase().includes(term)) ||
            (item.tech && item.tech.some(t => t.toLowerCase().includes(term)))
        );
    }

    // 显示/隐藏空状态
    if (items.length === 0) {
        container.innerHTML = '';
        emptyState.style.display = 'block';
        return;
    }
    emptyState.style.display = 'none';

    // 渲染卡片
    container.innerHTML = items.map((item, index) => `
        <div class="card" data-index="${index}" data-section="works">
            <div class="card-header">
                <div class="card-main">
                    <div class="card-title">
                        <span class="status-dot ${item.status || 'completed'}"></span>
                        ${escapeHtml(item.name || '未命名')}
                    </div>
                    <a href="${escapeHtml(item.url || '#')}" class="card-url" target="_blank" rel="noopener noreferrer">
                        ${escapeHtml(item.url || '#')}
                    </a>
                </div>
                <button class="card-toggle" aria-expanded="false" aria-label="展开详情">
                    <span>展开</span>
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                        <polyline points="6 9 12 15 18 9"></polyline>
                    </svg>
                </button>
            </div>
            <div class="card-body">
                <div class="card-notes">
                    <p class="card-meta-label">项目简介：</p>
                    <p>${escapeHtml(item.description || '暂无简介')}</p>
                </div>
                ${renderTechTags(item.tech)}
            </div>
        </div>
    `).join('');

    // 绑定展开/收起事件
    bindToggleEvents(container);
}

// 渲染技术栈标签
function renderTechTags(tech) {
    if (!tech || tech.length === 0) return '';

    const tags = Array.isArray(tech) ? tech : [tech];
    return `
        <div class="card-tech">
            <span class="card-meta-label">技术栈：</span>
            ${tags.map(t => `<span class="tech-tag">${escapeHtml(t)}</span>`).join('')}
        </div>
    `;
}

// 绑定展开/收起事件
function bindToggleEvents(container) {
    container.querySelectorAll('.card-toggle').forEach(button => {
        button.addEventListener('click', () => {
            const card = button.closest('.card');
            const body = card.querySelector('.card-body');
            const isExpanded = button.classList.contains('expanded');

            if (isExpanded) {
                button.classList.remove('expanded');
                button.setAttribute('aria-expanded', 'false');
                button.querySelector('span').textContent = '展开';
                body.classList.remove('expanded');
            } else {
                button.classList.add('expanded');
                button.setAttribute('aria-expanded', 'true');
                button.querySelector('span').textContent = '收起';
                body.classList.add('expanded');
            }
        });
    });
}

// 设置导航
function setupNavigation() {
    const nav = document.getElementById('nav');
    const navLinks = nav.querySelectorAll('.nav-link');
    const sections = document.querySelectorAll('.section');

    // 点击导航
    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const targetId = link.getAttribute('href').slice(1);
            const targetSection = document.getElementById(targetId);

            if (targetSection) {
                const navHeight = nav.offsetHeight;
                const targetPosition = targetSection.offsetTop - navHeight - 20;

                window.scrollTo({
                    top: targetPosition,
                    behavior: 'smooth'
                });

                // 更新激活状态
                navLinks.forEach(l => l.classList.remove('active'));
                link.classList.add('active');
            }
        });
    });

    // 滚动时更新导航状态
    const observerOptions = {
        rootMargin: '-50% 0px -50% 0px',
        threshold: 0
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const sectionId = entry.target.id;
                navLinks.forEach(link => {
                    link.classList.remove('active');
                    if (link.getAttribute('href') === `#${sectionId}`) {
                        link.classList.add('active');
                    }
                });
            }
        });
    }, observerOptions);

    sections.forEach(section => observer.observe(section));
}

// 设置搜索
function setupSearch() {
    const fundamentalSearch = document.getElementById('fundamental-search');
    const worksSearch = document.getElementById('works-search');

    let fundamentalDebounce;
    fundamentalSearch.addEventListener('input', (e) => {
        clearTimeout(fundamentalDebounce);
        fundamentalDebounce = setTimeout(() => {
            renderFundamental(e.target.value.trim());
        }, 150);
    });

    let worksDebounce;
    worksSearch.addEventListener('input', (e) => {
        clearTimeout(worksDebounce);
        worksDebounce = setTimeout(() => {
            renderWorks(e.target.value.trim());
        }, 150);
    });
}

// 工具函数：转义 HTML
function escapeHtml(text) {
    if (!text) return '';
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// 工具函数：格式化笔记（支持换行）
function formatNotes(notes) {
    if (!notes) return '<p>暂无学习心得</p>';

    const paragraphs = notes.split('\n').filter(p => p.trim());
    if (paragraphs.length === 0) return '<p>暂无学习心得</p>';

    return paragraphs.map(p => `<p>${escapeHtml(p)}</p>`).join('');
}
