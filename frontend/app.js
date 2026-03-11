// Tab switching
document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
        document.querySelectorAll('.tab-pane').forEach(p => p.classList.remove('active'));
        btn.classList.add('active');
        document.getElementById(btn.dataset.tab).classList.add('active');
    });
});

// Helper to get element ID
function getTabId(tabName, suffix) {
    const prefix = tabName.substring(0, 3);
    return prefix + suffix;
}

// Show/hide loaders and errors
function showLoader(tabName) {
    const el = document.getElementById(getTabId(tabName, 'Loader'));
    if (el) el.style.display = 'block';
}

function hideLoader(tabName) {
    const el = document.getElementById(getTabId(tabName, 'Loader'));
    if (el) el.style.display = 'none';
}

function showError(tabName, msg) {
    const el = document.getElementById(getTabId(tabName, 'Error'));
    if (el) {
        el.textContent = msg;
        el.style.display = 'block';
    }
}

function hideError(tabName) {
    const el = document.getElementById(getTabId(tabName, 'Error'));
    if (el) el.style.display = 'none';
}

// Image Generation
document.getElementById('generateBtn').addEventListener('click', generateImage);

async function generateImage() {
    const prompt = document.getElementById('prompt').value.trim();
    if (!prompt) {
        showError('generate', 'Vui lòng nhập mô tả');
        return;
    }

    showLoader('generate');
    hideError('generate');

    try {
        const response = await fetch('http://localhost:8000/api/generate', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ prompt })
        });

        if (!response.ok) throw new Error('Lỗi tạo ảnh');

        const data = await response.json();
        displayGeneratedImage(data.image_url, prompt);
        saveToHistory(data.image_url, 'generate', `Prompt: ${prompt}`);
    } catch (err) {
        showError('generate', err.message || 'Lỗi không xác định');
        console.error(err);
    } finally {
        hideLoader('generate');
    }
}

function displayGeneratedImage(imageUrl, prompt) {
    const result = document.getElementById('genResult');
    result.innerHTML = `
        <img src="${imageUrl}" alt="Generated: ${prompt}">
        <button onclick="downloadImage('${imageUrl}', 'generated.png')">Tải xuống</button>
    `;
}

// Image Enhancement
document.getElementById('enhanceBtn').addEventListener('click', enhanceImage);

async function enhanceImage() {
    const fileInput = document.getElementById('enhanceFile');
    const method = document.getElementById('enhanceMethod').value;
    
    if (!fileInput.files[0]) {
        showError('enhance', 'Vui lòng chọn ảnh');
        return;
    }

    showLoader('enhance');
    hideError('enhance');

    try {
        const reader = new FileReader();
        reader.onload = async (e) => {
            const base64 = e.target.result.split(',')[1];
            const response = await fetch('http://localhost:8000/api/enhance', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ image: base64, method })
            });

            if (!response.ok) throw new Error('Lỗi xử lý ảnh');

            const data = await response.json();
            displayEnhancedImage(data.image_url, method);
            saveToHistory(data.image_url, 'enhance', `Method: ${method}`);
            hideLoader('enhance');
        };
        reader.readAsDataURL(fileInput.files[0]);
    } catch (err) {
        showError('enhance', err.message || 'Lỗi không xác định');
        hideLoader('enhance');
    }
}

function displayEnhancedImage(imageUrl, method) {
    const result = document.getElementById('enhanceResult');
    result.innerHTML = `
        <p>Phương pháp: <strong>${method}</strong></p>
        <img src="${imageUrl}" alt="Enhanced">
        <button onclick="downloadImage('${imageUrl}', 'enhanced.png')">Tải xuống</button>
    `;
}

// History Management
function saveToHistory(imageUrl, type, details) {
    let history = JSON.parse(localStorage.getItem('history')) || [];
    history.unshift({
        id: Date.now(),
        imageUrl,
        type,
        details,
        timestamp: new Date().toLocaleString('vi-VN')
    });
    if (history.length > 100) history.pop();
    localStorage.setItem('history', JSON.stringify(history));
    loadHistory();
}

function loadHistory() {
    const history = JSON.parse(localStorage.getItem('history')) || [];
    const container = document.getElementById('historyContainer');
    
    if (history.length === 0) {
        container.innerHTML = '<p>Không có lịch sử</p>';
        return;
    }

    container.innerHTML = history.map(item => `
        <div class="history-item">
            <img src="${item.imageUrl}" alt="History">
            <div class="history-item-info">
                <small>${item.type}</small>
                <p>${item.timestamp}</p>
                <button onclick="downloadImage('${item.imageUrl}', '${item.id}.png')">Tải</button>
            </div>
        </div>
    `).join('');
}

// Filters
document.getElementById('filterType').addEventListener('change', filterHistory);

function filterHistory() {
    const filter = document.getElementById('filterType').value;
    let history = JSON.parse(localStorage.getItem('history')) || [];
    
    if (filter !== 'all') {
        history = history.filter(h => h.type === filter);
    }
    
    const container = document.getElementById('historyContainer');
    if (history.length === 0) {
        container.innerHTML = '<p>Không có dữ liệu</p>';
        return;
    }
    
    container.innerHTML = history.map(item => `
        <div class="history-item">
            <img src="${item.imageUrl}" alt="History">
            <div class="history-item-info">
                <small>${item.type}</small>
                <p>${item.timestamp}</p>
                <button onclick="downloadImage('${item.imageUrl}', '${item.id}.png')">Tải</button>
            </div>
        </div>
    `).join('');
}

// Character counter
document.getElementById('prompt').addEventListener('input', (e) => {
    document.getElementById('charCount').textContent = `${e.target.value.length}/500`;
});

// Download function
function downloadImage(imageUrl, filename) {
    fetch(imageUrl)
        .then(res => res.blob())
        .then(blob => {
            const url = window.URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;
            link.download = filename;
            link.click();
        });
}

// Initialize
document.querySelector('.tab-btn').click();
loadHistory();
