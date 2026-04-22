# Tutorial: Membangun Chat App dengan Ruby on Rails

---

## Daftar Isi

1. Pengenalan Rails vs Laravel
2. Instalasi
3. Membuat Project Baru
4. Memahami Struktur Folder
5. Konfigurasi Awal (Gemfile)
6. Database & Model
7. Controllers
8. Routes
9. Views (Tampilan)
10. JavaScript
11. CSS dengan Tailwind
12. Unit Testing
13. Konfigurasi Deploy
14. Deploy ke Render
15. Troubleshooting

---

## Bab 1 — Pengenalan Rails vs Laravel

Ruby on Rails (Rails) dan Laravel (PHP) adalah framework web yang sangat mirip konsepnya.
Keduanya menggunakan pola **MVC (Model-View-Controller)**.

| Konsep | Laravel (PHP) | Rails (Ruby) |
|---|---|---|
| Install dependencies | `composer install` | `bundle install` |
| File dependencies | `composer.json` | `Gemfile` |
| Lock file | `composer.lock` | `Gemfile.lock` |
| Jalankan perintah | `php artisan xxx` | `rails xxx` atau `bin/rails xxx` |
| Migration | `php artisan migrate` | `rails db:migrate` |
| Buat model | `php artisan make:model` | `rails generate model` |
| Routes | `routes/web.php` | `config/routes.rb` |
| Template | Blade (`.blade.php`) | ERB (`.html.erb`) |
| ORM | Eloquent | ActiveRecord |
| Test | PHPUnit | Minitest |

**Apa yang akan kita bangun?**
Chat app real-time tanpa login. User masukkan username + nama room, lalu bisa chat.
Siapapun yang tahu nama room bisa join. Pesan tersimpan di database.

---

## Bab 2 — Instalasi

### 2.1 Install Ruby (Windows)

1. Buka [rubyinstaller.org/downloads](https://rubyinstaller.org/downloads/)
2. Download **Ruby+Devkit** versi terbaru (misal `Ruby+Devkit 3.3.x`)
3. Jalankan installer, centang semua opsi
4. Di akhir instalasi, akan muncul terminal — ketik `3` lalu Enter (install MSYS2)
5. Tunggu sampai selesai

Verifikasi instalasi:

```powershell
ruby -v      # Harus muncul versi Ruby
gem -v       # Package manager Ruby (seperti Composer untuk PHP)
```

### 2.2 Install Rails

```powershell
gem install rails
rails -v     # Harus muncul Rails 8.x.x
```

### 2.3 Install Bundler

```powershell
gem install bundler
```

> **Catatan Windows:** Untuk semua perintah Rails, gunakan `bundle exec rails xxx`
> atau jalankan `bundle binstubs --all` sekali agar bisa pakai `bin/rails xxx`.
> Ini memastikan versi gem yang dipakai adalah milik project, bukan global.

---

## Bab 3 — Membuat Project Baru

```powershell
# Masuk ke folder tempat kamu menyimpan project
cd C:\Users\NamaKamu\Documents

# Buat project baru dengan Tailwind CSS
rails new chatapp --css tailwind --asset-pipeline propshaft

# Masuk ke folder project
cd chatapp
```

> **Penjelasan flag:**
> - `--css tailwind` → install Tailwind CSS otomatis
> - `--asset-pipeline propshaft` → pakai Propshaft (pengelola aset modern)

---

## Bab 4 — Memahami Struktur Folder

```
chatapp/
├── app/
│   ├── assets/           ← CSS, gambar, JavaScript
│   ├── controllers/      ← Logic request/response (seperti Controller di Laravel)
│   ├── models/           ← Model database (seperti Model/Eloquent di Laravel)
│   └── views/            ← Template HTML (seperti Blade di Laravel)
├── config/
│   ├── routes.rb         ← Daftar URL (seperti routes/web.php di Laravel)
│   └── database.yml      ← Konfigurasi database (seperti .env DB_* di Laravel)
├── db/
│   └── migrate/          ← File migration (seperti database/migrations/ di Laravel)
├── test/                 ← Unit test (seperti tests/ di Laravel)
├── Gemfile               ← Daftar dependencies (seperti composer.json)
└── Gemfile.lock          ← Lock file (seperti composer.lock)
```

---

## Bab 5 — Konfigurasi Awal

### 5.1 Edit Gemfile

Buka `Gemfile` dan **ganti seluruh isinya** dengan kode berikut.
Kita menghapus beberapa gem yang tidak diperlukan untuk project ini
(kamal, thruster, image_processing) karena menyebabkan masalah di Windows.

**File: `Gemfile`**

```ruby
source "https://rubygems.org"

gem "rails", "~> 8.1.3"
gem "propshaft"
gem "sqlite3", ">= 2.1"
gem "puma", ">= 5.0"
gem "tailwindcss-rails"
gem "jbuilder"

gem "tzinfo-data", platforms: %i[ windows jruby ]

gem "solid_cache"
gem "solid_queue"
gem "solid_cable"

gem "bootsnap", require: false

group :development, :test do
  gem "debug", platforms: %i[ mri windows ], require: "debug/prelude"
end

group :development do
  gem "web-console"
end

group :production do
  # PostgreSQL untuk Render (Linux) — tidak diinstall di Windows
  gem "pg"
end

group :test do
  gem "capybara"
  gem "selenium-webdriver"
end
```

### 5.2 Konfigurasi Bundler & Install Gems

```powershell
# Beritahu Bundler: jangan install gem group :production di Windows
# (gem 'pg' butuh PostgreSQL native library yang tidak ada di Windows)
bundle config set --local without production

# Install semua gems
bundle install
```

> **Analogi Laravel:** Ini seperti jalankan `composer install` tapi skip
> beberapa package yang hanya diperlukan di server production.

---

## Bab 6 — Database & Model

### 6.1 Buat Migration

Migration adalah cara mengubah struktur database lewat kode.
Di Laravel kamu pakai `php artisan make:migration`, di Rails bisa pakai
`rails generate migration` atau buat file manual.

Buat file **`db/migrate/20260101000001_create_messages.rb`**:

```ruby
class CreateMessages < ActiveRecord::Migration[8.1]
  def change
    create_table :messages do |t|
      t.string :content, null: false
      t.string :username, null: false
      t.string :room_code, null: false, default: "general"
      t.timestamps  # otomatis buat kolom created_at dan updated_at
    end

    add_index :messages, :room_code  # index untuk query lebih cepat
  end
end
```

> **Analogi Laravel:**
> ```php
> // Laravel migration
> Schema::create('messages', function (Blueprint $table) {
>     $table->id();
>     $table->string('content');
>     $table->string('username');
>     $table->string('room_code')->default('general');
>     $table->index('room_code');
>     $table->timestamps();
> });
> ```

### 6.2 Jalankan Migration

```powershell
bundle exec rails db:create db:migrate
```

### 6.3 Buat Model

Buat file **`app/models/message.rb`**:

```ruby
class Message < ApplicationRecord
  # Validasi — seperti $rules di Laravel FormRequest
  validates :content, presence: true, length: { maximum: 500 }
  validates :username, presence: true, length: { maximum: 30 }
  validates :room_code, presence: true, length: { maximum: 50 }

  # Scope — seperti query scope di Eloquent Laravel
  # Message.in_room("general") → WHERE room_code = 'general'
  scope :in_room, ->(code) { where(room_code: code.to_s.downcase.strip) }

  # Message.recent → ORDER BY created_at LIMIT 50
  scope :recent, -> { order(:created_at).last(50) }
end
```

> **Analogi Laravel:**
> ```php
> class Message extends Model {
>     protected $rules = [
>         'content' => 'required|max:500',
>         'username' => 'required|max:30',
>         'room_code' => 'required|max:50',
>     ];
>
>     public function scopeInRoom($query, $code) {
>         return $query->where('room_code', strtolower(trim($code)));
>     }
> }
> ```

---

## Bab 7 — Controllers

Controller menerima request, mengambil data dari model, lalu mengirim ke view.

### 7.1 Chats Controller

Buat file **`app/controllers/chats_controller.rb`**:

```ruby
class ChatsController < ApplicationController
  # Halaman lobby (form username + room)
  # Seperti: public function lobby() { return view('lobby'); }
  def lobby
  end

  # Halaman chat room
  # Seperti: public function index(Request $request, $room_code) { ... }
  def index
    @room_code = params[:room_code].to_s.downcase.strip
    @messages = Message.in_room(@room_code).order(:created_at).last(50)
  end
end
```

### 7.2 Messages Controller

Buat file **`app/controllers/messages_controller.rb`**:

```ruby
class MessagesController < ApplicationController
  # GET /messages?room_code=general&since_id=5
  # Dipakai JS untuk polling pesan baru
  def index
    since_id = params[:since_id].to_i
    room_code = params[:room_code].to_s.downcase.strip
    messages = Message.in_room(room_code).where("id > ?", since_id).order(:created_at).limit(50)

    # render json — seperti response()->json() di Laravel
    render json: messages.map { |m|
      { id: m.id, content: m.content, username: m.username, created_at: m.created_at.strftime("%H:%M") }
    }
  end

  # POST /messages
  # Dipakai JS untuk kirim pesan baru
  def create
    @message = Message.new(
      content: params.dig(:message, :content),
      username: params.dig(:message, :username).presence || "Anonymous",
      room_code: params.dig(:message, :room_code).to_s.downcase.strip
    )

    if @message.save
      render json: {
        id: @message.id, content: @message.content,
        username: @message.username, created_at: @message.created_at.strftime("%H:%M")
      }, status: :created   # HTTP 201
    else
      render json: { errors: @message.errors.full_messages }, status: :unprocessable_entity  # HTTP 422
    end
  end
end
```

---

## Bab 8 — Routes

**File: `config/routes.rb`** (ganti seluruh isinya):

```ruby
Rails.application.routes.draw do
  root "chats#lobby"                                     # GET /  → ChatsController#lobby
  get "/chat/:room_code", to: "chats#index", as: :chat_room  # GET /chat/general → ChatsController#index
  resources :messages, only: [:index, :create]           # GET+POST /messages
  get "up" => "rails/health#show", as: :rails_health_check
end
```

> **Analogi Laravel (`routes/web.php`):**
> ```php
> Route::get('/', [ChatsController::class, 'lobby'])->name('lobby');
> Route::get('/chat/{room_code}', [ChatsController::class, 'index'])->name('chat_room');
> Route::get('/messages', [MessagesController::class, 'index']);
> Route::post('/messages', [MessagesController::class, 'create']);
> ```

Cek semua routes yang ada:

```powershell
bundle exec rails routes
```

---

## Bab 9 — Views (Tampilan)

Views di Rails menggunakan format ERB (Embedded Ruby).
`<%= ... %>` untuk output, `<% ... %>` untuk logika (tanpa output).

> **Analogi Laravel Blade:**
> | Blade | ERB |
> |---|---|
> | `{{ $variable }}` | `<%= @variable %>` |
> | `@foreach($items as $item)` | `<% @items.each do \|item\| %>` |
> | `@if($condition)` | `<% if condition %>` |
> | `@endif` | `<% end %>` |
> | `{{ route('name') }}` | `<%= chat_room_path(room_code: "x") %>` |

### 9.1 Layout Utama

**File: `app/views/layouts/application.html.erb`** (ganti seluruh isinya):

```erb
<!DOCTYPE html>
<html lang="id" class="h-full">
  <head>
    <title><%= content_for(:title) || "ChatApp" %></title>
    <meta name="viewport" content="width=device-width,initial-scale=1">
    <%= csrf_meta_tags %>
    <%= csp_meta_tag %>
    <%= stylesheet_link_tag "tailwind" %>
    <%= javascript_include_tag "chat", defer: true %>
  </head>
  <body class="h-full">
    <%= yield %>
  </body>
</html>
```

### 9.2 Halaman Lobby

Buat folder `app/views/chats/` lalu buat file **`app/views/chats/lobby.html.erb`**:

```erb
<div class="min-h-screen bg-slate-900 flex items-center justify-center p-4">
  <div class="w-full max-w-md">

    <%# Logo & Title %>
    <div class="text-center mb-8">
      <div class="w-16 h-16 bg-indigo-600 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg shadow-indigo-500/30">
        <svg class="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
            d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
        </svg>
      </div>
      <h1 class="text-3xl font-bold text-white">ChatApp</h1>
      <p class="text-slate-400 mt-2">Chat real-time tanpa perlu daftar akun</p>
    </div>

    <%# Form Card %>
    <div class="bg-slate-800 rounded-2xl p-6 border border-slate-700 shadow-xl">
      <form id="lobby-form" class="space-y-4">

        <%# Username %>
        <div>
          <label class="block text-sm font-medium text-slate-300 mb-1.5">
            Nama Panggilanmu
          </label>
          <input id="username-input" type="text" maxlength="30"
            placeholder="cth: Budi, Alice123..."
            autocomplete="nickname"
            class="w-full bg-slate-700 border border-slate-600 text-white placeholder-slate-400 rounded-xl px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all" />
        </div>

        <%# Room Code %>
        <div>
          <label class="block text-sm font-medium text-slate-300 mb-1.5">
            Room Chat
          </label>
          <input id="room-input" type="text" maxlength="50"
            placeholder="cth: general, tim-dev, rahasia-123..."
            autocomplete="off"
            class="w-full bg-slate-700 border border-slate-600 text-white placeholder-slate-400 rounded-xl px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all" />
          <p class="text-slate-500 text-xs mt-1.5">
            Ketik nama room yang sudah ada untuk join, atau nama baru untuk membuat room.
          </p>
        </div>

        <%# Pesan Error %>
        <p id="lobby-error" class="hidden text-rose-400 text-sm"></p>

        <%# Tombol Submit %>
        <button type="submit"
          class="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-xl py-3 transition-colors mt-2 flex items-center justify-center gap-2">
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5"
              d="M13 7l5 5m0 0l-5 5m5-5H6" />
          </svg>
          Masuk ke Chat
        </button>
      </form>
    </div>

    <p class="text-center text-slate-600 text-xs mt-6">
      Room bersifat publik — siapapun yang tahu nama room bisa join.
    </p>
  </div>
</div>
```

### 9.3 Halaman Chat

Buat file **`app/views/chats/index.html.erb`**:

```erb
<%# Kirim room_code ke JavaScript lewat meta tag %>
<meta name="room-code" content="<%= @room_code %>">

<div class="flex flex-col h-screen bg-slate-900">

  <%# Header %>
  <header class="bg-slate-800 border-b border-slate-700 px-4 py-3 flex items-center justify-between shrink-0">
    <div class="flex items-center gap-3">
      <%= link_to root_path, class: "w-9 h-9 bg-indigo-600 rounded-xl flex items-center justify-center hover:bg-indigo-700 transition-colors" do %>
        <svg class="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
            d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
        </svg>
      <% end %>
      <div>
        <h1 class="text-white font-bold text-sm leading-none">ChatApp</h1>
        <p class="text-slate-400 text-xs mt-0.5"># <%= @room_code %></p>
      </div>
    </div>
    <div class="flex items-center gap-2">
      <div class="w-2 h-2 bg-emerald-400 rounded-full"></div>
      <span id="username-display" class="text-slate-300 font-medium text-sm">...</span>
    </div>
  </header>

  <%# Area Pesan (scrollable) %>
  <div id="messages-container" class="flex-1 overflow-y-auto px-4 py-6 space-y-4">
    <% if @messages.empty? %>
      <div class="flex flex-col items-center justify-center h-full text-center py-20">
        <div class="w-16 h-16 bg-slate-700 rounded-2xl flex items-center justify-center mb-4">
          <svg class="w-8 h-8 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
              d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
          </svg>
        </div>
        <p class="text-slate-400 font-medium">Room <span class="text-indigo-400">#<%= @room_code %></span> kosong</p>
        <p class="text-slate-500 text-sm mt-1">Jadilah yang pertama memulai percakapan!</p>
      </div>
    <% else %>
      <% @messages.each do |message| %>
        <div data-message-id="<%= message.id %>" class="flex items-end gap-2">
          <div class="w-8 h-8 rounded-full bg-indigo-500 flex items-center justify-center text-white text-xs font-bold shrink-0">
            <%= message.username.first.upcase %>
          </div>
          <div class="max-w-xs lg:max-w-md xl:max-w-lg">
            <p class="text-xs text-slate-400 mb-1">
              <%= message.username %> &middot; <%= message.created_at.strftime("%H:%M") %>
            </p>
            <div class="px-4 py-2 rounded-2xl rounded-bl-sm text-sm leading-relaxed bg-slate-700 text-slate-100">
              <%= message.content %>
            </div>
          </div>
        </div>
      <% end %>
    <% end %>
  </div>

  <%# Input Area %>
  <div class="bg-slate-800 border-t border-slate-700 px-4 py-3 shrink-0">
    <form id="message-form" class="flex items-center gap-3">
      <input id="message-input" type="text" maxlength="500"
        placeholder="Tulis pesan di #<%= @room_code %>..."
        autocomplete="off"
        class="flex-1 bg-slate-700 border border-slate-600 text-white placeholder-slate-400 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all" />
      <button id="send-btn" type="submit"
        class="w-10 h-10 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed rounded-xl flex items-center justify-center transition-colors shrink-0">
        <svg class="w-4 h-4 text-white rotate-45" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
        </svg>
      </button>
    </form>
    <p class="text-slate-500 text-xs mt-1.5 text-center">
      Pesan diperbarui setiap ~2 detik &middot; Max 500 karakter
    </p>
  </div>

</div>
```

---

## Bab 10 — JavaScript

### 10.1 Buat folder dan file JS

Buat folder `app/assets/javascripts/` lalu buat file **`app/assets/javascripts/chat.js`**:

```javascript
// ─── Helpers ────────────────────────────────────────────────────────────────

function getUsername() { return localStorage.getItem("chatUsername"); }
function setUsername(v) { localStorage.setItem("chatUsername", v); }

// Ambil CSRF token dari meta tag — diperlukan untuk request POST
// Seperti @csrf_token di Laravel atau X-CSRF-TOKEN header di Axios
function csrfToken() {
  return document.querySelector('meta[name="csrf-token"]').content;
}

// Normalisasi room code: huruf kecil, spasi jadi "-", max 50 karakter
function normalizeRoomCode(raw) {
  return raw.trim().toLowerCase()
    .replace(/[^a-z0-9-]/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 50);
}

// Pilih warna avatar berdasarkan username (konsisten per user)
function avatarColor(username) {
  const colors = [
    "bg-indigo-500", "bg-rose-500", "bg-emerald-500",
    "bg-amber-500", "bg-sky-500", "bg-violet-500", "bg-pink-500"
  ];
  return colors[
    username.split("").reduce((a, c) => a + c.charCodeAt(0), 0) % colors.length
  ];
}

// Escape HTML untuk mencegah XSS
function escapeHtml(text) {
  const d = document.createElement("div");
  d.appendChild(document.createTextNode(text));
  return d.innerHTML;
}

// ─── Chat Page ──────────────────────────────────────────────────────────────

// Buat elemen HTML untuk satu pesan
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
      <div class="px-4 py-2 rounded-2xl text-sm leading-relaxed
        ${isOwn
          ? "bg-indigo-600 text-white rounded-br-sm"
          : "bg-slate-700 text-slate-100 rounded-bl-sm"}">
        ${escapeHtml(msg.content)}
      </div>
    </div>`;
  return el;
}

let lastMessageId = 0;

// Polling: ambil pesan baru setiap 2.5 detik
// Seperti: setInterval(() => axios.get('/messages?since_id=X'), 2500) di Laravel+Vue
async function pollMessages(roomCode) {
  try {
    const res = await fetch(
      `/messages?since_id=${lastMessageId}&room_code=${encodeURIComponent(roomCode)}`,
      { headers: { Accept: "application/json" } }
    );
    if (!res.ok) return;
    const messages = await res.json();
    if (!messages.length) return;

    const container = document.getElementById("messages-container");
    const username = getUsername();
    // Cek apakah user sedang scroll ke bawah
    const atBottom =
      container.scrollHeight - container.scrollTop - container.clientHeight < 60;

    messages.forEach(msg => {
      if (msg.id > lastMessageId) {
        lastMessageId = msg.id;
        container.appendChild(buildMessageEl(msg, username));
      }
    });

    if (atBottom) container.scrollTop = container.scrollHeight;
  } catch (_) {}
}

// Kirim pesan baru via POST /messages
async function sendMessage(content, username, roomCode) {
  const res = await fetch("/messages", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-CSRF-Token": csrfToken(),
      Accept: "application/json"
    },
    body: JSON.stringify({ message: { content, username, room_code: roomCode } })
  });
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    alert((data.errors || []).join(", ") || "Gagal kirim pesan.");
    return false;
  }
  return true;
}

function initChat() {
  const username = getUsername();
  // Kalau belum ada username, redirect ke lobby
  if (!username) { window.location.href = "/"; return; }

  const roomCode = document.querySelector('meta[name="room-code"]')?.content;
  const container = document.getElementById("messages-container");
  const messageForm = document.getElementById("message-form");
  const messageInput = document.getElementById("message-input");
  const sendBtn = document.getElementById("send-btn");

  document.getElementById("username-display").textContent = username;

  // Set lastMessageId dari pesan yang sudah di-render server
  const lastEl = container.querySelector("[data-message-id]:last-child");
  if (lastEl) lastMessageId = parseInt(lastEl.dataset.messageId) || 0;

  container.scrollTop = container.scrollHeight;

  messageForm.addEventListener("submit", async function(e) {
    e.preventDefault();
    const content = messageInput.value.trim();
    if (!content) return;

    sendBtn.disabled = true;
    messageInput.disabled = true;

    const ok = await sendMessage(content, username, roomCode);
    if (ok) {
      messageInput.value = "";
      await pollMessages(roomCode);  // langsung poll setelah kirim
    }

    sendBtn.disabled = false;
    messageInput.disabled = false;
    messageInput.focus();
  });

  setInterval(() => pollMessages(roomCode), 2500);
}

// ─── Lobby Page ─────────────────────────────────────────────────────────────

function initLobby() {
  const form = document.getElementById("lobby-form");
  const usernameInput = document.getElementById("username-input");
  const roomInput = document.getElementById("room-input");
  const errorEl = document.getElementById("lobby-error");

  // Isi username dari localStorage kalau pernah login sebelumnya
  const savedUsername = getUsername();
  if (savedUsername) usernameInput.value = savedUsername;

  form.addEventListener("submit", function(e) {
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
    window.location.href = `/chat/${roomCode}`;  // redirect ke room
  });
}

// ─── Router ─────────────────────────────────────────────────────────────────

document.addEventListener("DOMContentLoaded", function() {
  if (document.getElementById("lobby-form")) {
    initLobby();
  } else if (document.getElementById("messages-container")) {
    initChat();
  }
});
```

---

## Bab 11 — CSS dengan Tailwind

### 11.1 Buat input file Tailwind

Buat folder `app/assets/tailwind/` lalu buat file **`app/assets/tailwind/application.css`**:

```css
@import "tailwindcss";
```

### 11.2 Build Tailwind

```powershell
bundle exec rails tailwindcss:build
```

---

## Bab 12 — Unit Testing

Testing di Rails menggunakan **Minitest** (built-in).
Seperti PHPUnit di Laravel, tapi syntax-nya berbeda.

> **Analogi:**
> | Laravel PHPUnit | Rails Minitest |
> |---|---|
> | `$this->assertTrue(...)` | `assert ...` |
> | `$this->assertFalse(...)` | `assert_not ...` |
> | `$this->assertEquals(a, b)` | `assert_equal a, b` |
> | `$this->assertDatabaseHas(...)` | `assert msg.persisted?` |

### 12.1 Fixtures (Data Dummy untuk Test)

Fixtures adalah data yang otomatis dimasukkan ke database test sebelum test dijalankan.
Seperti **factories** atau **seeders** khusus test di Laravel.

Buat/edit file **`test/fixtures/messages.yml`**:

```yaml
hello:
  content: "Halo semua!"
  username: "Alice"
  room_code: "general"

world:
  content: "Hey, ada yang bisa bantu?"
  username: "Bob"
  room_code: "general"

other_room:
  content: "Ini pesan di room lain"
  username: "Charlie"
  room_code: "dev-team"
```

### 12.2 Model Test

Buat file **`test/models/message_test.rb`**:

```ruby
require "test_helper"

class MessageTest < ActiveSupport::TestCase
  # Helper: buat message valid, bisa override field tertentu
  def valid_message(overrides = {})
    Message.new({ content: "Hello", username: "Alice", room_code: "general" }.merge(overrides))
  end

  test "valid dengan semua field terisi" do
    assert valid_message.valid?
  end

  test "tidak valid tanpa content" do
    msg = valid_message(content: nil)
    assert_not msg.valid?
    assert_includes msg.errors[:content], "can't be blank"
  end

  test "tidak valid tanpa username" do
    msg = valid_message(username: nil)
    assert_not msg.valid?
    assert_includes msg.errors[:username], "can't be blank"
  end

  test "tidak valid tanpa room_code" do
    msg = valid_message(room_code: nil)
    assert_not msg.valid?
    assert_includes msg.errors[:room_code], "can't be blank"
  end

  test "content maksimal 500 karakter" do
    assert_not valid_message(content: "a" * 501).valid?
    assert valid_message(content: "a" * 500).valid?
  end

  test "username maksimal 30 karakter" do
    assert_not valid_message(username: "a" * 31).valid?
    assert valid_message(username: "a" * 30).valid?
  end

  test "room_code maksimal 50 karakter" do
    assert_not valid_message(room_code: "a" * 51).valid?
    assert valid_message(room_code: "a" * 50).valid?
  end

  test "scope in_room hanya kembalikan pesan dari room tersebut" do
    msgs = Message.in_room("general")
    assert msgs.all? { |m| m.room_code == "general" }
    assert_not msgs.any? { |m| m.room_code == "dev-team" }
  end

  test "scope in_room case-insensitive" do
    count_lower = Message.in_room("general").count
    count_upper = Message.in_room("GENERAL").count
    assert_equal count_lower, count_upper
  end

  test "bisa disimpan ke database" do
    msg = Message.create!(content: "Test", username: "Tester", room_code: "general")
    assert msg.persisted?
  end
end
```

### 12.3 Controller Test — Chats

Buat folder `test/controllers/` lalu buat file **`test/controllers/chats_controller_test.rb`**:

```ruby
require "test_helper"

class ChatsControllerTest < ActionDispatch::IntegrationTest
  test "GET / menampilkan lobby (200 OK)" do
    get root_path
    assert_response :success
  end

  test "GET /chat/:room_code menampilkan chat room" do
    get chat_room_path(room_code: "general")
    assert_response :success
  end

  test "room_code dinormalisasi ke huruf kecil" do
    get chat_room_path(room_code: "GENERAL")
    assert_response :success
  end
end
```

### 12.4 Controller Test — Messages

Buat file **`test/controllers/messages_controller_test.rb`**:

```ruby
require "test_helper"

class MessagesControllerTest < ActionDispatch::IntegrationTest
  test "POST /messages membuat pesan baru" do
    assert_difference("Message.count", 1) do
      post messages_path,
        params: { message: { content: "Halo!", username: "Tester", room_code: "general" } },
        as: :json
    end
    assert_response :created   # HTTP 201
  end

  test "POST /messages pakai username default kalau kosong" do
    post messages_path,
      params: { message: { content: "Halo!", username: "", room_code: "general" } },
      as: :json
    assert_response :created
    assert_equal "Anonymous", JSON.parse(response.body)["username"]
  end

  test "POST /messages gagal kalau content kosong" do
    assert_no_difference("Message.count") do
      post messages_path,
        params: { message: { content: "", username: "Tester", room_code: "general" } },
        as: :json
    end
    assert_response :unprocessable_entity   # HTTP 422
    assert JSON.parse(response.body)["errors"].any?
  end

  test "room_code disimpan dalam huruf kecil" do
    post messages_path,
      params: { message: { content: "Halo!", username: "Tester", room_code: "Dev-Team" } },
      as: :json
    assert_response :created
    assert_equal "dev-team", Message.last.room_code
  end

  test "GET /messages mengembalikan JSON array" do
    get messages_path, params: { room_code: "general" }, as: :json
    assert_response :success
    assert_kind_of Array, JSON.parse(response.body)
  end

  test "GET /messages?since_id= hanya kembalikan pesan setelah ID tertentu" do
    old_msg = Message.create!(content: "Lama", username: "Alice", room_code: "general")
    new_msg = Message.create!(content: "Baru", username: "Bob", room_code: "general")

    get messages_path, params: { since_id: old_msg.id, room_code: "general" }, as: :json
    ids = JSON.parse(response.body).map { |m| m["id"] }

    assert_includes ids, new_msg.id
    assert_not_includes ids, old_msg.id
  end

  test "response JSON punya field yang benar" do
    post messages_path,
      params: { message: { content: "Test!", username: "Budi", room_code: "general" } },
      as: :json
    data = JSON.parse(response.body)
    assert data.key?("id")
    assert data.key?("content")
    assert data.key?("username")
    assert data.key?("created_at")
  end
end
```

### 12.5 Jalankan Tests

```powershell
# Migrate database test dulu
bundle exec rails db:migrate RAILS_ENV=test

# Jalankan semua test
bundle exec rails test

# Jalankan test tertentu saja
bundle exec rails test test/models/message_test.rb
bundle exec rails test test/controllers/messages_controller_test.rb
```

Output sukses akan terlihat seperti:
```
Finished in 0.5 seconds.
15 tests, 20 assertions, 0 failures, 0 errors
```

---

## Bab 13 — Konfigurasi Deploy

### 13.1 Konfigurasi Database (development & production)

**File: `config/database.yml`** (ganti seluruh isinya):

```yaml
# Development & Test: SQLite (simpel, tidak perlu install database terpisah)
default: &default
  adapter: sqlite3
  max_connections: <%= ENV.fetch("RAILS_MAX_THREADS") { 5 } %>
  timeout: 5000

development:
  <<: *default
  database: storage/development.sqlite3

test:
  <<: *default
  database: storage/test.sqlite3

# Production (Render): PostgreSQL via DATABASE_URL
production:
  primary: &production_primary
    adapter: postgresql
    url: <%= ENV["DATABASE_URL"] %>
    pool: <%= ENV.fetch("RAILS_MAX_THREADS") { 5 } %>
  cache:
    <<: *production_primary
    migrations_paths: db/cache_migrate
  queue:
    <<: *production_primary
    migrations_paths: db/queue_migrate
  cable:
    <<: *production_primary
    migrations_paths: db/cable_migrate
```

### 13.2 Konfigurasi Action Cable

**File: `config/cable.yml`** (ganti seluruh isinya):

```yaml
development:
  adapter: async

test:
  adapter: test

production:
  adapter: async
```

### 13.3 File render.yaml

Buat file **`render.yaml`** di root project:

```yaml
services:
  - type: web
    name: chatapp
    runtime: ruby
    plan: free
    buildCommand: |
      bundle install
      bundle exec rails tailwindcss:build
      bundle exec rails assets:precompile
      bundle exec rails db:migrate
      bundle exec rails db:migrate:cache
      bundle exec rails db:migrate:queue
      bundle exec rails db:migrate:cable
    startCommand: bundle exec rails server -b 0.0.0.0 -p $PORT
    healthCheckPath: /up
    envVars:
      - key: RAILS_ENV
        value: production
      - key: RAILS_LOG_TO_STDOUT
        value: "true"
      - key: RAILS_SERVE_STATIC_FILES
        value: "true"
      - key: RAILS_MASTER_KEY
        sync: false
      - key: DATABASE_URL
        fromDatabase:
          name: chatapp-db
          property: connectionString

databases:
  - name: chatapp-db
    plan: free
    databaseName: chatapp_production
    user: chatapp
```

### 13.4 Tambah Platform Linux ke Gemfile.lock

```powershell
bundle lock --add-platform x86_64-linux
```

---

## Bab 14 — Deploy ke Render

### 14.1 Setup GitHub

```powershell
# Inisialisasi git (kalau belum)
git init
git add .
git commit -m "Initial commit: chatapp"

# Buat repo di GitHub, lalu:
git remote add origin https://github.com/username/chatapp.git
git push -u origin main
```

### 14.2 Setup Render

1. Buka **[render.com](https://render.com)** → daftar/login
2. Klik **New +** → **Blueprint**
3. Hubungkan akun GitHub
4. Pilih repo `chatapp`
5. Render akan membaca `render.yaml` dan membuat:
   - 1 Web Service (Rails app)
   - 1 PostgreSQL database (gratis)
6. Klik **Apply**

### 14.3 Set Environment Variable RAILS_MASTER_KEY

Ini **wajib** dilakukan atau app tidak bisa jalan:

1. Di Render dashboard → klik service **chatapp**
2. Klik tab **Environment**
3. Klik **Add Environment Variable**
4. Key: `RAILS_MASTER_KEY`
5. Value: buka file `config/master.key` di project kamu, copy isinya
6. Klik **Save Changes**
7. Render akan otomatis re-deploy

### 14.4 Cek Deploy

- Klik tab **Logs** untuk lihat proses build
- Kalau berhasil, muncul URL seperti `https://chatapp-xxxx.onrender.com`
- Klik URL tersebut → app sudah online!

> **Catatan penting:** Render free tier akan "tidur" setelah 15 menit tidak ada request.
> Request pertama setelah tidur butuh ~30 detik untuk "bangun" kembali.
> Data pesan tetap tersimpan di PostgreSQL meski app tidur.

---

## Bab 15 — Troubleshooting

### Error: Could not find gem 'pg'
```powershell
bundle config set --local without production
bundle install
```

### Error: An error occurred while installing io-console
```powershell
# Install MSYS2 toolchain
ridk install
# Pilih option 3, tunggu selesai, lalu:
bundle install
```

### Error: platform x86_64-linux not supported
```powershell
bundle lock --add-platform x86_64-linux
git add Gemfile.lock && git commit -m "Add linux platform" && git push
```

### Error: Specified input file does not exist (Tailwind)
```powershell
# Pastikan file ini ada:
# app/assets/tailwind/application.css  ← isinya: @import "tailwindcss";
bundle exec rails tailwindcss:build
```

### Error: Migrations are pending
```powershell
bundle exec rails db:migrate
bundle exec rails db:migrate RAILS_ENV=test
```

### Error: db:migrate:all not found
Gunakan perintah terpisah:
```powershell
bundle exec rails db:migrate
bundle exec rails db:migrate:cache
bundle exec rails db:migrate:queue
bundle exec rails db:migrate:cable
```

---

## Ringkasan Perintah Penting

```powershell
# Setup awal (jalankan sekali)
bundle config set --local without production
bundle install
bundle exec rails db:create db:migrate
bundle exec rails tailwindcss:build

# Development sehari-hari
bundle exec rails server              # jalankan server → buka localhost:3000
bundle exec rails test                # jalankan semua test
bundle exec rails db:migrate          # jalankan migration baru
bundle exec rails routes              # lihat semua URL yang tersedia
bundle exec rails console             # REPL interaktif (seperti php artisan tinker)

# Sebelum deploy
bundle lock --add-platform x86_64-linux
git add . && git commit -m "..." && git push
```

---

*Tutorial ini dibuat untuk project ChatApp Ruby on Rails. Semoga bermanfaat!*
