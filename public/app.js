const chatMessages  = document.getElementById('chatMessages');
const welcomeMsg    = document.getElementById('welcomeMsg');
const msgInput      = document.getElementById('msgInput');
const fileInput     = document.getElementById('fileInput');
const attachPreview = document.getElementById('attachPreview');
const attachIcon    = document.getElementById('attachIcon');
const attachName    = document.getElementById('attachName');
const attachRemove  = document.getElementById('attachRemove');
const sendBtn       = document.getElementById('sendBtn');
const statusDot     = document.getElementById('statusDot');
const statusText    = document.getElementById('statusText');

// ── Server health check ──────────────────────────────
async function checkServer() {
    try {
        const res = await fetch('/health');
        if (res.ok) {
            statusDot.className  = 'status-dot online';
            statusText.textContent = 'Online';
        } else throw new Error();
    } catch {
        statusDot.className  = 'status-dot offline';
        statusText.textContent = 'Offline';
    }
}
checkServer();

// ── Helpers ──────────────────────────────────────────
function fileTypeIcon(mime) {
    if (mime.startsWith('image/')) return '🖼️';
    if (mime.startsWith('audio/')) return '🎵';
    if (mime === 'application/pdf') return '📕';
    return '📄';
}

function nowTime() {
    return new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
}

// ── File input ───────────────────────────────────────
fileInput.addEventListener('change', () => {
    const file = fileInput.files[0];
    if (!file) return;
    attachIcon.textContent = fileTypeIcon(file.type);
    attachName.textContent = `${file.name}  (${(file.size / 1024).toFixed(1)} KB)`;
    attachPreview.classList.add('show');
});

attachRemove.addEventListener('click', () => {
    fileInput.value = '';
    attachPreview.classList.remove('show');
});

// ── Auto-resize textarea ─────────────────────────────
msgInput.addEventListener('input', () => {
    msgInput.style.height = 'auto';
    msgInput.style.height = Math.min(msgInput.scrollHeight, 120) + 'px';
});

// ── Enter to send (Shift+Enter = newline) ────────────
msgInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        handleSend();
    }
});

sendBtn.addEventListener('click', handleSend);

// ── Append message bubble ────────────────────────────
function appendMsg(role, content, attachmentName = null) {
    if (welcomeMsg) welcomeMsg.style.display = 'none';

    const row = document.createElement('div');
    row.className = `msg-row ${role}`;

    const avatar = document.createElement('div');
    avatar.className = 'msg-avatar';
    avatar.textContent = role === 'bot' ? '🩺' : '👤';

    const group = document.createElement('div');
    group.className = 'msg-group';

    const bubble = document.createElement('div');
    bubble.className = 'msg-bubble';

    if (role === 'user' && attachmentName) {
        const badge = document.createElement('div');
        badge.className = 'attach-badge';
        badge.textContent = `📎 ${attachmentName}`;
        bubble.appendChild(badge);
        if (content) {
            const br = document.createElement('div');
            br.style.height = '2px';
            bubble.appendChild(br);
        }
    }

    const span = document.createElement('span');
    if (role === 'bot') {
        span.innerHTML = content;
    } else {
        span.textContent = content;
    }
    bubble.appendChild(span);

    const time = document.createElement('div');
    time.className = 'msg-time';
    time.textContent = nowTime();

    group.appendChild(bubble);
    group.appendChild(time);
    row.appendChild(avatar);
    row.appendChild(group);
    chatMessages.appendChild(row);
    chatMessages.scrollTop = chatMessages.scrollHeight;

    return bubble;
}

// ── Typing indicator ─────────────────────────────────
function showTyping() {
    if (document.getElementById('typingRow')) return;
    const row = document.createElement('div');
    row.className = 'typing-row';
    row.id = 'typingRow';

    const avatar = document.createElement('div');
    avatar.className = 'msg-avatar';
    avatar.style.cssText = 'width:34px;height:34px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:1em;background:linear-gradient(135deg,#60a5fa,#1e40af);box-shadow:0 3px 10px rgba(59,130,246,0.35);flex-shrink:0';
    avatar.textContent = '🩺';

    const bubble = document.createElement('div');
    bubble.className = 'typing-bubble';
    bubble.innerHTML = `
        <div class="typing-dot"></div>
        <div class="typing-dot"></div>
        <div class="typing-dot"></div>`;

    row.appendChild(avatar);
    row.appendChild(bubble);
    chatMessages.appendChild(row);
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

function hideTyping() {
    const row = document.getElementById('typingRow');
    if (row) row.remove();
}

// ── Error bubble ─────────────────────────────────────
function appendError(msg) {
    const row = document.createElement('div');
    row.className = 'msg-row bot';

    const avatar = document.createElement('div');
    avatar.className = 'msg-avatar';
    avatar.style.cssText = 'width:34px;height:34px;border-radius:50%;display:flex;align-items:center;justify-content:center;background:linear-gradient(135deg,#60a5fa,#1e40af);box-shadow:0 3px 10px rgba(59,130,246,0.35);flex-shrink:0;font-size:1em';
    avatar.textContent = '🩺';

    const bubble = document.createElement('div');
    bubble.className = 'msg-bubble';
    bubble.style.cssText = 'background:rgba(239,68,68,0.12);border:1px solid rgba(239,68,68,0.3);color:#dc2626;';
    bubble.textContent = `❌ ${msg}`;

    row.appendChild(avatar);
    row.appendChild(bubble);
    chatMessages.appendChild(row);
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

// ── Main send ────────────────────────────────────────
async function handleSend() {
    const prompt = msgInput.value.trim();
    const file   = fileInput.files[0];

    if (!prompt && !file) return;

    appendMsg('user', prompt || '', file ? file.name : null);

    msgInput.value = '';
    msgInput.style.height = 'auto';
    const sentFile = file;
    fileInput.value = '';
    attachPreview.classList.remove('show');
    sendBtn.disabled = true;

    showTyping();

    try {
        const formData = new FormData();
        if (prompt)    formData.append('prompt', prompt);
        if (sentFile)  formData.append('file', sentFile);

        const res = await fetch('/api/generate', {
            method: 'POST',
            body: formData,
        });

        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();
        if (!data.success) throw new Error(data.error);

        hideTyping();
        appendMsg('bot', marked.parse(data.response));
    } catch (err) {
        hideTyping();
        appendError(`Terjadi kesalahan: ${err.message}`);
    } finally {
        sendBtn.disabled = false;
        msgInput.focus();
    }
}
