// ============================================================
// 全局状态
// ============================================================
let token = localStorage.getItem('token') || '';
let currentBookId = null;
let allTransactions = [];
let currentModalType = 'EXPENSE';
const API_BASE = 'http://localhost:8081';

// ============================================================
// API 请求
// ============================================================
async function api(method, url, body) {
    const headers = { 'Content-Type': 'application/json' };
    if (token) headers['Authorization'] = 'Bearer ' + token;
    try {
        const res = await fetch(API_BASE + url, {
            method,
            headers,
            body: body ? JSON.stringify(body) : null
        });
        if (res.status === 401) {
            localStorage.removeItem('token');
            token = '';
            showLoginPage();
            throw new Error('登录已过期，请重新登录');
        }
        if (!res.ok) {
            const text = await res.text();
            throw new Error(text || res.statusText);
        }
        return res.json();
    } catch (e) {
        throw e;
    }
}

// ============================================================
// 页面切换
// ============================================================
function showLoginPage() {
    document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
    document.getElementById('loginPage').classList.add('active');
    document.getElementById('mainPage').classList.remove('active');
    document.getElementById('statsPage').classList.remove('active');
    document.getElementById('profilePage').classList.remove('active');
}

function showMainPage() {
    document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
    document.getElementById('mainPage').classList.add('active');
    document.getElementById('statsPage').classList.remove('active');
    document.getElementById('profilePage').classList.remove('active');
}

function switchTab(tab) {
    document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
    if (tab === 'home') {
        showMainPage();
        document.querySelector('.nav-item:first-child').classList.add('active');
    } else if (tab === 'stats') {
        document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
        document.getElementById('statsPage').classList.add('active');
        document.querySelector('.nav-item:nth-child(2)').classList.add('active');
        renderStats();
    } else if (tab === 'profile') {
        document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
        document.getElementById('profilePage').classList.add('active');
        document.querySelector('.nav-item:nth-child(3)').classList.add('active');
    }
}

// ============================================================
// 登录/注册
// ============================================================
document.querySelectorAll('.login-tabs .tab-btn').forEach(btn => {
    btn.addEventListener('click', function() {
        document.querySelectorAll('.login-tabs .tab-btn').forEach(b => b.classList.remove('active'));
        this.classList.add('active');
        const tab = this.dataset.tab;
        document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
        document.getElementById(tab === 'login' ? 'loginForm' : 'registerForm').classList.add('active');
        document.getElementById('authResult').className = 'result-msg';
    });
});
async function handleLogin() {
    const username = document.getElementById('loginUsername').value.trim();
    const password = document.getElementById('loginPassword').value;
    if (!username || !password) {
        showAuthResult('请填写用户名和密码', 'error');
        return;
    }
    try {
        const data = await api('POST', '/api/auth/login', { username, password });
        token = data.token;
        localStorage.setItem('token', token);
        showAuthResult('✅ 登录成功！', 'success');
        document.getElementById('userName').textContent = username;
        await loadBooks();
        showMainPage();
    } catch (e) {
        showAuthResult('❌ ' + e.message, 'error');
    }
}
async function handleRegister() {
    const username = document.getElementById('regUsername').value.trim();
    const password = document.getElementById('regPassword').value;
    const email = document.getElementById('regEmail').value.trim();
    if (!username || !password) {
        showAuthResult('请填写用户名和密码', 'error');
        return;
    }
    try {
        const data = await api('POST', '/api/auth/register', { username, password, email });
        token = data.token;
        localStorage.setItem('token', token);
        showAuthResult('✅ 注册成功，已自动登录！', 'success');
        document.getElementById('userName').textContent = username;
        await loadBooks();
        showMainPage();
    } catch (e) {
        showAuthResult('❌ ' + e.message, 'error');
    }
}

function showAuthResult(msg, type) {
    const el = document.getElementById('authResult');
    el.textContent = msg;
    el.className = 'result-msg ' + type;
}

function handleLogout() {
    localStorage.removeItem('token');
    token = '';
    showLoginPage();
    document.getElementById('authResult').className = 'result-msg';
}

// ============================================================
// 账本管理
// ============================================================
async function loadBooks() {
    try {
        const data = await api('GET', '/api/books');
        const select = document.getElementById('bookSelect');
        select.innerHTML = '';
        if (data && data.length > 0) {
            data.forEach(b => {
                const opt = document.createElement('option');
                opt.value = b.id;
                opt.textContent = (b.icon || '📘') + ' ' + b.name;
                select.appendChild(opt);
            });
            select.value = data[0].id;
            currentBookId = data[0].id;
            await loadTransactions();
        } else {
            const opt = document.createElement('option');
            opt.value = '';
            opt.textContent = '暂无账本，请创建';
            select.appendChild(opt);
        }
    } catch (e) {
        console.error('加载账本失败:', e);
    }
}

function onBookChange() {
    currentBookId = parseInt(document.getElementById('bookSelect').value);
    if (currentBookId) loadTransactions();
}

function showCreateBook() {
    document.getElementById('bookModal').classList.add('show');
}

function closeBookModal() {
    document.getElementById('bookModal').classList.remove('show');
}

async function submitBook() {
    const name = document.getElementById('newBookName').value.trim();
    if (!name) {
        alert('请输入账本名称');
        return;
    }
    try {
        await api('POST', '/api/books', { name, icon: '📘', isDefault: false });
        closeBookModal();
        document.getElementById('newBookName').value = '';
        await loadBooks();
    } catch (e) {
        alert('创建失败：' + e.message);
    }
}

// ============================================================
// 记账
// ============================================================
function openRecordModal(type) {
    currentModalType = type;
    document.getElementById('modalTitle').textContent = type === 'EXPENSE' ? '💸 记支出' : '💰 记收入';
    document.getElementById('modalAmount').value = '';
    document.getElementById('modalNote').value = '';
    document.getElementById('modalDate').value = new Date().toISOString().slice(0, 10);
    document.getElementById('recordModal').classList.add('show');
}

function closeModal() {
    document.getElementById('recordModal').classList.remove('show');
}

async function submitRecord() {
    if (!currentBookId) {
        alert('请先选择账本');
        return;
    }
    const amount = parseFloat(document.getElementById('modalAmount').value);
    const category = document.getElementById('modalCategory').value;
    const note = document.getElementById('modalNote').value.trim();
    const date = document.getElementById('modalDate').value;
    if (!amount || amount <= 0) {
        alert('请输入有效金额');
        return;
    }
    try {
        await api('POST', '/api/transactions', {
            type: currentModalType,
            amount,
            category,
            note: note || category,
            transactionDate: date,
            bookId: currentBookId
        });
        closeModal();
        await loadTransactions();
    } catch (e) {
        alert('记账失败：' + e.message);
    }
}

// ============================================================
// 加载流水
// ============================================================
async function loadTransactions() {
    if (!currentBookId) return;
    try {
        const data = await api('GET', '/api/transactions/book/' + currentBookId);
        allTransactions = data || [];
        renderTransactions();
        updateStats();
    } catch (e) {
        console.error('加载流水失败:', e);
    }
}

function renderTransactions() {
    const container = document.getElementById('txList');
    document.getElementById('txCount').textContent = allTransactions.length + ' 笔';
    if (!allTransactions || allTransactions.length === 0) {
        container.innerHTML = '<div class="empty-state">📭 还没有记账记录</div>';
        return;
    }
    const list = allTransactions.slice().reverse().slice(0, 10);
    let html = '';
    list.forEach(t => {
        const isIncome = t.type === 'INCOME';
        const icon = isIncome ? '💰' : '💸';
        const cls = isIncome ? 'income' : 'expense';
        const sign = isIncome ? '+' : '-';
        html += `
            <div class="tx-item">
                <div class="tx-left">
                    <span class="tx-icon">${icon}</span>
                    <div class="tx-info">
                        <div class="tx-category">${t.category || '其他'}</div>
                        <div class="tx-note">${t.note || ''}</div>
                    </div>
                </div>
                <span class="tx-amount ${cls}">${sign} ¥${Number(t.amount).toFixed(2)}</span>
            </div>
        `;
    });
    container.innerHTML = html;
}

function updateStats() {
    let income = 0,
        expense = 0;
    allTransactions.forEach(t => {
        if (t.type === 'INCOME') income += Number(t.amount);
        else expense += Number(t.amount);
    });
    document.getElementById('totalIncome').textContent = income.toFixed(2);
    document.getElementById('totalExpense').textContent = expense.toFixed(2);
    document.getElementById('totalBalance').textContent = (income - expense).toFixed(2);
}

// ============================================================
// 统计页
// ============================================================
function renderStats() {
    let income = 0,
        expense = 0;
    allTransactions.forEach(t => {
        if (t.type === 'INCOME') income += Number(t.amount);
        else expense += Number(t.amount);
    });
    document.getElementById('statsTotalIncome').textContent = income.toFixed(2);
    document.getElementById('statsTotalExpense').textContent = expense.toFixed(2);
    document.getElementById('statsBalance').textContent = (income - expense).toFixed(2);
    document.getElementById('statsCount').textContent = allTransactions.length;

    drawPieChart(allTransactions.filter(t => t.type === 'EXPENSE'));
    drawTrendChart(allTransactions);
}

// ===== 饼图 =====
function drawPieChart(expenses) {
    const canvas = document.getElementById('pieChart');
    const ctx = canvas.getContext('2d');
    const rect = canvas.parentElement.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    canvas.style.width = rect.width + 'px';
    canvas.style.height = rect.height + 'px';
    ctx.scale(dpr, dpr);
    const W = rect.width,
        H = rect.height;
    ctx.clearRect(0, 0, W, H);
    if (!expenses || expenses.length === 0) {
        ctx.fillStyle = '#ccc';
        ctx.font = '14px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('暂无支出数据', W / 2, H / 2);
        document.getElementById('pieLegend').innerHTML = '';
        return;
    }
    const map = {};
    expenses.forEach(t => {
        const cat = t.category || '其他';
        map[cat] = (map[cat] || 0) + Number(t.amount);
    });
    const entries = Object.entries(map);
    const total = entries.reduce((s, e) => s + e[1], 0);
    const colors = ['#6C5CE7', '#A29BFE', '#FD79A8', '#FDCB6E', '#00CEC9', '#FF7675', '#74B9FF', '#55EFC4', '#FAB1A0', '#81ECEC'];
    const cx = W / 2,
        cy = H / 2;
    const radius = Math.min(W, H) / 2 - 10;
    let startAngle = -Math.PI / 2;
    entries.forEach(([cat, val], i) => {
        const slice = (val / total) * 2 * Math.PI;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.arc(cx, cy, radius, startAngle, startAngle + slice);
        ctx.closePath();
        ctx.fillStyle = colors[i % colors.length];
        ctx.fill();
        startAngle += slice;
    });
    let legendHtml = entries.map(([cat, val], i) => {
        const pct = ((val / total) * 100).toFixed(1);
        return `<span><span style="display:inline-block;width:12px;height:12px;border-radius:3px;background:${colors[i % colors.length]};vertical-align:middle;margin-right:4px;"></span>${cat} ${pct}%</span>`;
    }).join('');
    document.getElementById('pieLegend').innerHTML = legendHtml;
}

// ===== 趋势图 =====
function drawTrendChart(list) {
    const canvas = document.getElementById('trendChart');
    const ctx = canvas.getContext('2d');
    const rect = canvas.parentElement.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    canvas.style.width = rect.width + 'px';
    canvas.style.height = rect.height + 'px';
    ctx.scale(dpr, dpr);
    const W = rect.width,
        H = rect.height;
    ctx.clearRect(0, 0, W, H);
    if (!list || list.length === 0) {
        ctx.fillStyle = '#ccc';
        ctx.font = '14px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('暂无数据', W / 2, H / 2);
        return;
    }
    const pad = { top: 10, bottom: 20, left: 30, right: 10 };
    const chartW = W - pad.left - pad.right;
    const chartH = H - pad.top - pad.bottom;
    const months = [];
    const now = new Date();
    for (let i = 5; i >= 0; i--) {
        const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
        months.push(d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0'));
    }
    const monthly = months.map(m => {
        const items = list.filter(t => t.transactionDate && t.transactionDate.startsWith(m));
        let income = 0,
            expense = 0;
        items.forEach(t => {
            if (t.type === 'INCOME') income += Number(t.amount);
            else expense += Number(t.amount);
        });
        return { month: m, income, expense };
    });
    const maxVal = Math.max(1, ...monthly.map(m => Math.max(m.income, m.expense)));

    // 网格
    ctx.strokeStyle = '#f0f0f0';
    ctx.lineWidth = 0.5;
    for (let i = 0; i <= 4; i++) {
        const y = pad.top + chartH - (i / 4) * chartH;
        ctx.beginPath();
        ctx.moveTo(pad.left, y);
        ctx.lineTo(W - pad.right, y);
        ctx.stroke();
        ctx.fillStyle = '#bbb';
        ctx.font = '9px sans-serif';
        ctx.textAlign = 'right';
        ctx.textBaseline = 'middle';
        ctx.fillText((maxVal / 4 * i).toFixed(0), pad.left - 4, y);
    }

    // 支出折线（红色）
    if (monthly.some(m => m.expense > 0)) {
        ctx.strokeStyle = '#f44336';
        ctx.lineWidth = 2;
        ctx.beginPath();
        monthly.forEach((m, i) => {
            const x = pad.left + (i / (months.length - 1 || 1)) * chartW;
            const y = pad.top + chartH - (m.expense / maxVal) * chartH;
            i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
        });
        ctx.stroke();
        monthly.forEach((m, i) => {
            const x = pad.left + (i / (months.length - 1 || 1)) * chartW;
            const y = pad.top + chartH - (m.expense / maxVal) * chartH;
            ctx.beginPath();
            ctx.arc(x, y, 3, 0, 2 * Math.PI);
            ctx.fillStyle = '#f44336';
            ctx.fill();
        });
    }

    // 收入折线（绿色）
    if (monthly.some(m => m.income > 0)) {
        ctx.strokeStyle = '#4CAF50';
        ctx.lineWidth = 2;
        ctx.beginPath();
        monthly.forEach((m, i) => {
            const x = pad.left + (i / (months.length - 1 || 1)) * chartW;
            const y = pad.top + chartH - (m.income / maxVal) * chartH;
            i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
        });
        ctx.stroke();
        monthly.forEach((m, i) => {
            const x = pad.left + (i / (months.length - 1 || 1)) * chartW;
            const y = pad.top + chartH - (m.income / maxVal) * chartH;
            ctx.beginPath();
            ctx.arc(x, y, 3, 0, 2 * Math.PI);
            ctx.fillStyle = '#4CAF50';
            ctx.fill();
        });
    }

    // 月份标签
    ctx.fillStyle = '#999';
    ctx.font = '9px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    monthly.forEach((m, i) => {
        const x = pad.left + (i / (months.length - 1 || 1)) * chartW;
        ctx.fillText(m.month.slice(5), x, pad.top + chartH + 4);
    });

    // 图例
    ctx.font = '9px sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillStyle = '#4CAF50';
    ctx.fillRect(W - 80, 2, 14, 3);
    ctx.fillStyle = '#333';
    ctx.fillText('收入', W - 62, 0);
    ctx.fillStyle = '#f44336';
    ctx.fillRect(W - 30, 2, 14, 3);
    ctx.fillStyle = '#333';
    ctx.fillText('支出', W - 12, 0);
}

// ============================================================
// 窗口自适应
// ============================================================
let resizeTimer;
window.addEventListener('resize', function() {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
        if (document.getElementById('statsPage').classList.contains('active')) {
            renderStats();
        }
    }, 300);
});

// ============================================================
// 初始化
// ============================================================
window.onload = function() {
    if (token) {
        // 尝试用 token 加载数据
        loadBooks().then(() => {
            showMainPage();
            document.querySelector('.nav-item:first-child').classList.add('active');
        }).catch(() => {
            localStorage.removeItem('token');
            token = '';
            showLoginPage();
        });
    } else {
        showLoginPage();
    }
};