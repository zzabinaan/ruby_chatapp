// ─── Helpers ────────────────────────────────────────────────────────────────

const USERNAME_KEY = "chatUsername";
const USERNAME_TTL = 24 * 60 * 60 * 1000; // 24 jam

function getUsername() {
  try {
    const raw = localStorage.getItem(USERNAME_KEY);
    if (!raw) return null;
    const { value, expiry } = JSON.parse(raw);
    if (Date.now() > expiry) {
      localStorage.removeItem(USERNAME_KEY);
      return null;
    }
    return value;
  } catch (_) {
    return null;
  }
}

function setUsername(v) {
  localStorage.setItem(USERNAME_KEY, JSON.stringify({ value: v, expiry: Date.now() + USERNAME_TTL }));
}

function csrfToken() {
  return document.querySelector('meta[name="csrf-token"]').content;
}

function normalizeRoomCode(raw) {
  return raw.trim().toLowerCase().replace(/[^a-z0-9-]/g, "-").replace(/-+/g, "-").slice(0, 50);
}

function avatarColor(username) {
  const colors = ["bg-indigo-500","bg-rose-500","bg-emerald-500","bg-amber-500","bg-sky-500","bg-violet-500","bg-pink-500"];
  return colors[username.split("").reduce((a, c) => a + c.charCodeAt(0), 0) % colors.length];
}

function escapeHtml(text) {
  const d = document.createElement("div");
  d.appendChild(document.createTextNode(text));
  return d.innerHTML;
}

// ─── Chat page ──────────────────────────────────────────────────────────────

function buildMessageEl(msg, currentUser) {
  const isOwn = msg.username === currentUser;
  const color = avatarColor(msg.username);
  const el = document.createElement("div");
  el.dataset.messageId = msg.id;
  el.className = "flex items-end gap-2 " + (isOwn ? "flex-row-reverse" : "");
  el.innerHTML = `
    <div class="w-8 h-8 rounded-full ${color} flex items-center justify-center text-white text-xs font-bold shrink-0">
      ${escapeHtml(msg.username.charAt(0).toUpperCase())}
    </div>
    <div class="max-w-xs lg:max-w-md xl:max-w-lg">
      <p class="text-xs text-slate-400 mb-1 ${isOwn ? "text-right" : ""}">
        ${isOwn ? "You" : escapeHtml(msg.username)} &middot; ${msg.created_at}
      </p>
      <div class="px-4 py-2 rounded-2xl text-sm leading-relaxed ${isOwn ? "bg-indigo-600 text-white rounded-br-sm" : "bg-slate-700 text-slate-100 rounded-bl-sm"}">
        ${escapeHtml(msg.content)}
      </div>
    </div>`;
  return el;
}

let lastMessageId = 0;

async function pollMessages(roomCode) {
  try {
    const res = await fetch(`/messages?since_id=${lastMessageId}&room_code=${encodeURIComponent(roomCode)}`, {
      headers: { Accept: "application/json" }
    });
    if (!res.ok) return;
    const messages = await res.json();
    if (!messages.length) return;

    const container = document.getElementById("messages-container");
    const username = getUsername();
    const atBottom = container.scrollHeight - container.scrollTop - container.clientHeight < 60;

    messages.forEach(msg => {
      if (msg.id > lastMessageId) {
        lastMessageId = msg.id;
        container.appendChild(buildMessageEl(msg, username));
      }
    });

    if (atBottom) container.scrollTop = container.scrollHeight;
  } catch (_) {}
}

async function sendMessage(content, username, roomCode) {
  const res = await fetch("/messages", {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-CSRF-Token": csrfToken(), Accept: "application/json" },
    body: JSON.stringify({ message: { content, username, room_code: roomCode } })
  });
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    alert((data.errors || []).join(", ") || "Gagal kirim pesan.");
    return false;
  }
  return true;
}

function fixServerRenderedMessages(currentUser) {
  document.querySelectorAll("#messages-container > [data-message-id]").forEach(el => {
    const msgUsername = el.dataset.username;
    if (!msgUsername) return;

    const avatar = el.querySelector(".rounded-full");
    if (avatar) {
      const correctColor = avatarColor(msgUsername);
      ["bg-indigo-500","bg-rose-500","bg-emerald-500","bg-amber-500","bg-sky-500","bg-violet-500","bg-pink-500"].forEach(c => avatar.classList.remove(c));
      avatar.classList.add(correctColor);
    }

    if (msgUsername !== currentUser) return;
    el.classList.add("flex-row-reverse");
    const p = el.querySelector("p");
    if (p) p.classList.add("text-right");
    const bubble = el.querySelector(".rounded-2xl");
    if (bubble) {
      bubble.classList.remove("bg-slate-700", "text-slate-100", "rounded-bl-sm");
      bubble.classList.add("bg-indigo-600", "text-white", "rounded-br-sm");
    }
  });
}

function initChat() {
  const username = getUsername();

  // Kalau belum ada username, balik ke lobby
  if (!username) {
    window.location.href = "/";
    return;
  }

  const roomCode = document.querySelector('meta[name="room-code"]')?.content;
  const container = document.getElementById("messages-container");
  const messageForm = document.getElementById("message-form");
  const messageInput = document.getElementById("message-input");
  const sendBtn = document.getElementById("send-btn");

  document.getElementById("username-display").textContent = username;
  fixServerRenderedMessages(username);

  // Set lastMessageId dari pesan yang di-render server
  const lastEl = container.querySelector("[data-message-id]:last-child");
  if (lastEl) lastMessageId = parseInt(lastEl.dataset.messageId) || 0;

  container.scrollTop = container.scrollHeight;

  messageForm.addEventListener("submit", async function (e) {
    e.preventDefault();
    const content = messageInput.value.trim();
    if (!content) return;

    sendBtn.disabled = true;
    messageInput.disabled = true;

    const ok = await sendMessage(content, username, roomCode);
    if (ok) {
      messageInput.value = "";
      await pollMessages(roomCode);
    }

    sendBtn.disabled = false;
    messageInput.disabled = false;
    messageInput.focus();
  });

  setInterval(() => pollMessages(roomCode), 2500);
}

// ─── Lobby page ─────────────────────────────────────────────────────────────

function initLobby() {
  const form = document.getElementById("lobby-form");
  const usernameInput = document.getElementById("username-input");
  const roomInput = document.getElementById("room-input");
  const errorEl = document.getElementById("lobby-error");

  // Pre-fill username kalau sudah pernah chat sebelumnya
  const savedUsername = getUsername();
  if (savedUsername) usernameInput.value = savedUsername;

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    errorEl.classList.add("hidden");

    const username = usernameInput.value.trim().slice(0, 30);
    const roomCode = normalizeRoomCode(roomInput.value);

    if (!username) {
      errorEl.textContent = "Nama tidak boleh kosong.";
      errorEl.classList.remove("hidden");
      usernameInput.focus();
      return;
    }
    if (!roomCode) {
      errorEl.textContent = "Nama room tidak boleh kosong.";
      errorEl.classList.remove("hidden");
      roomInput.focus();
      return;
    }

    setUsername(username);
    window.location.href = `/chat/${roomCode}`;
  });
}

// ─── Router ─────────────────────────────────────────────────────────────────

document.addEventListener("DOMContentLoaded", function () {
  if (document.getElementById("lobby-form")) {
    initLobby();
  } else if (document.getElementById("messages-container")) {
    initChat();
  }
});
