let projectsData = [];
let activeTheme = 'all';
let activeStack = 'all';

const grid = document.getElementById('project-grid');
const stackFilterRow = document.getElementById('stack-filter-row');
const stackToggleBtn = document.getElementById('stack-toggle-btn');
const emptyFilterMessage = document.getElementById('empty-filter-message');

const DEVICON_BASE = 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons';
const STACK_META = {
    java: { label: 'Java', icon: `${DEVICON_BASE}/java/java-original.svg` },
    spring: { label: 'Spring Boot', icon: `${DEVICON_BASE}/spring/spring-original.svg` },
    python: { label: 'Python', icon: `${DEVICON_BASE}/python/python-original.svg` },
    rust: { label: 'Rust', icon: `${DEVICON_BASE}/rust/rust-original.svg` },
    typescript: { label: 'TypeScript', icon: `${DEVICON_BASE}/typescript/typescript-original.svg` },
    javascript: { label: 'JavaScript', icon: `${DEVICON_BASE}/javascript/javascript-original.svg` },
    nodejs: { label: 'Node.js', icon: `${DEVICON_BASE}/nodejs/nodejs-original.svg` },
    postgresql: { label: 'PostgreSQL', icon: `${DEVICON_BASE}/postgresql/postgresql-original.svg` },
    sqlite: { label: 'SQLite', icon: `${DEVICON_BASE}/sqlite/sqlite-original.svg` },
    firebase: { label: 'Firebase', icon: `${DEVICON_BASE}/firebase/firebase-original.svg` },
    solidity: { label: 'Solidity', icon: `${DEVICON_BASE}/solidity/solidity-original.svg` },
    grpc: { label: 'gRPC', icon: `${DEVICON_BASE}/grpc/grpc-original.svg` },
    d3js: { label: 'D3.js', icon: `${DEVICON_BASE}/d3js/d3js-original.svg` },
    html5: { label: 'HTML5', icon: `${DEVICON_BASE}/html5/html5-original.svg` },
    css3: { label: 'CSS3', icon: `${DEVICON_BASE}/css3/css3-original.svg` },
    vercel: { label: 'Vercel', icon: `${DEVICON_BASE}/vercel/vercel-original.svg` },
    render: { label: 'Render', icon: 'https://cdn.simpleicons.org/render/46E3B7' },
    hostinger: { label: 'Hostinger', icon: 'https://cdn.simpleicons.org/hostinger/673DE6' },
    markdown: { label: 'Markdown', icon: `${DEVICON_BASE}/markdown/markdown-original.svg` }
};

// 1. Carga de Dados e Renderização Inicial
async function loadProjects() {
    lucide.createIcons();
    try {
        const response = await fetch('projects.json');
        if (!response.ok) throw new Error();
        projectsData = await response.json();
        buildStackFilters();
        renderCards();
    } catch {
        if (grid) grid.innerHTML = "<p class='error-message'>Erro ao carregar os projetos. Verifique o console.</p>";
    }
}

function getRandomLayoutClass() {
    const random = Math.random();
    if (random < 0.6) return ''; // Aqui pode ser vazio (normal)
    if (random < 0.8) return ''; // Aqui pode ser wide
    return ''; // Aqui pode ser tall
}

// 2. Construção de Interface (Filtros de Stack e Cards)
function buildStackFilters() {
    if (!stackFilterRow) return;
    const availableStacks = Object.keys(STACK_META).filter(key =>
        projectsData.some(p => Array.isArray(p.stacks) && p.stacks.includes(key))
    );

    const buttons = [
        `<button type="button" class="stack-btn active" onclick="filterByStack('all', this)">Todas</button>`,
        ...availableStacks.map(key => {
            const meta = STACK_META[key];
            return `<button type="button" class="stack-btn" onclick="filterByStack('${key}', this)">${meta.label}</button>`;
        })
    ];

    stackFilterRow.innerHTML = buttons.join('');
}

function renderStackIcons(stacks) {
    if (!Array.isArray(stacks) || stacks.length === 0) return '';
    const icons = stacks
        .filter(key => STACK_META[key])
        .map(key => {
            const { label, icon } = STACK_META[key];
            return `<img src="${icon}" alt="${label}" title="${label}" class="card-stack-icon" loading="lazy">`;
        })
        .join('');

    return icons ? `<div class="card-stack-icons">${icons}</div>` : '';
}

function renderCards() {
    if (!grid) return;
    grid.innerHTML = projectsData.map(p => {
        const layoutClass = getRandomLayoutClass();
        const stacks = Array.isArray(p.stacks) ? p.stacks : [];
        const stackIconsHTML = renderStackIcons(stacks);
        const tags = p.tags.map(t => `<span class="tag ${t.class}">${t.name}</span>`).join('');
        const links = [
            { url: p.prodUrl, icon: 'external-link', label: 'Produção' },
            { url: p.repoUrl, icon: 'git-branch', label: 'Repositório' }
        ].filter(l => l.url).map(l => `
            <a href="${l.url}" target="_blank" class="card-link-btn" onclick="event.stopPropagation()">
                <i data-lucide="${l.icon}" class="lucide-icon"></i> ${l.label}
            </a>`).join('');

        // Constrói os detalhes dinamicamente baseando-se em challenge e solution
        let detailsHTML = '';
        if (p.challenge) {
            detailsHTML += `<h2>O Desafio</h2><p>${p.challenge}</p>`;
        }
        if (p.solution) {
            detailsHTML += `<h2>A Solução</h2><p>${p.solution}</p>`;
        }
        if (!detailsHTML) {
            detailsHTML = '<p>Detalhes adicionais em breve...</p>';
        }

        return `
            <div class="card ${layoutClass}" data-category="${p.category}" data-stacks="${stacks.join(',')}" onclick="expandCard(this)">
                <button class="minimize-btn" onclick="minimizeCard(event, this)"><i data-lucide="minus"></i></button>
                <div class="tags-wrapper">${tags}</div>
                <div class="card-header"><h3>${p.title}</h3><p>${p.description}</p></div>
                ${stackIconsHTML}
                <div class="card-details">${detailsHTML}</div>
                ${links ? `<div class="card-links">${links}</div>` : ''}
            </div>`;
    }).join('');
    lucide.createIcons();
}

// 3. Sistema de Filtros em Duas Camadas
function toggleStackFilter() {
    if (!stackFilterRow || !stackToggleBtn) return;
    const isOpen = stackFilterRow.classList.toggle('is-open');
    stackToggleBtn.classList.toggle('active', isOpen);
    stackToggleBtn.setAttribute('aria-expanded', String(isOpen));
    stackFilterRow.setAttribute('aria-hidden', String(!isOpen));
}

function filterByTheme(theme, btn) {
    activeTheme = theme;
    document.querySelectorAll('#theme-filter-row .filter-btn:not(.stack-toggle-btn)')
        .forEach(b => b.classList.toggle('active', b === btn));
    applyFilters();
}

function filterByStack(stack, btn) {
    activeStack = stack;
    document.querySelectorAll('#stack-filter-row .stack-btn')
        .forEach(b => b.classList.toggle('active', b === btn));
    if (stackToggleBtn) {
        stackToggleBtn.classList.toggle('has-active-stack', stack !== 'all');
    }
    applyFilters();
}

function applyFilters() {
    let visibleCount = 0;

    document.querySelectorAll('.card').forEach(card => {
        if (card.classList.contains('expanded')) {
            minimizeCard({ stopPropagation: () => { } }, card.querySelector('.minimize-btn'));
        }

        const cardCategory = card.getAttribute('data-category');
        const cardStacks = (card.getAttribute('data-stacks') || '').split(',').filter(Boolean);

        const matchesTheme = activeTheme === 'all' || cardCategory === activeTheme;
        const matchesStack = activeStack === 'all' || cardStacks.includes(activeStack);
        const isVisible = matchesTheme && matchesStack;

        card.classList.toggle('hidden', !isVisible);
        if (isVisible) {
            visibleCount++;
            card.classList.remove('animate-fade-in');
            card.offsetHeight; // Trigger reflow
            card.classList.add('animate-fade-in');
        }
    });

    if (emptyFilterMessage) {
        emptyFilterMessage.hidden = visibleCount > 0;
    }
}

// 4. Mecânica de Expansão e Minimização
function expandCard(card) {
    if (card.classList.contains('expanded')) return;

    const rect = card.getBoundingClientRect();
    const placeholder = card.cloneNode(false);
    placeholder.className += ' placeholder';
    placeholder.style.visibility = 'hidden';

    card._placeholder = placeholder;
    card.parentNode.insertBefore(placeholder, card);

    Object.assign(card.style, {
        position: 'fixed', top: `${rect.top}px`, left: `${rect.left}px`,
        width: `${rect.width}px`, height: `${rect.height}px`, margin: '0', zIndex: '9999'
    });

    card.offsetHeight; // Flush styles
    card.classList.add('expanded');
    Object.assign(card.style, { top: '0', left: '0', width: '100vw', height: '100vh' });
    document.body.style.overflow = 'hidden';
}

function minimizeCard(event, btn) {
    event.stopPropagation();
    const card = btn.closest('.card');
    const p = card._placeholder;

    if (!p) return;
    card.classList.remove('expanded');
    const rect = p.getBoundingClientRect();
    Object.assign(card.style, { top: `${rect.top}px`, left: `${rect.left}px`, width: `${rect.width}px`, height: `${rect.height}px` });

    setTimeout(() => {
        if (card.classList.contains('expanded')) return;
        Object.assign(card.style, { position: '', top: '', left: '', width: '', height: '', margin: '', zIndex: '' });
        p.remove();
        card._placeholder = null;
        document.body.style.overflow = '';
    }, 400);
}

loadProjects();
