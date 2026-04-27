# Ruby Chat App

A real-time multi-room chat application built with Ruby on Rails 8, Tailwind CSS, and vanilla JavaScript — no WebSockets, no frontend framework.

## Tech Stack

| Layer | Technology |
|---|---|
| Backend | Ruby 4.0.3 / Rails 8.1.3 |
| Database | SQLite (development), PostgreSQL (production) |
| Styling | Tailwind CSS |
| Frontend | Vanilla JavaScript |

## Features

- Create or join any room by name — no sign-up required
- Username persisted in `localStorage` with a 24-hour TTL
- Messages poll every 2.5 seconds (last 50 messages per room)
- Own messages appear on the right with a distinct color; others on the left
- Avatar color is deterministic per username
- Input validation on both client and server (max 500 chars per message)

## Getting Started

### Prerequisites

- Ruby 4.0.3 (use `rbenv` or `rvm`)
- Bundler
- Node.js (for Tailwind CSS build)

### Setup

```bash
git clone <repo-url>
cd ruby_chatapp

bundle install

rails db:create db:migrate

rails tailwindcss:build

rails server
```

Then open [http://localhost:3000](http://localhost:3000).

### Quick demo

1. Open two browser tabs (or windows) at `http://localhost:3000`
2. Enter different usernames, use the same room name (e.g. `general`)
3. Send messages — they appear in real time across both tabs

## Project Structure

```
app/
  controllers/
    chats_controller.rb     # lobby + chat room pages
    messages_controller.rb  # JSON API: index (poll), create (send)
  models/
    message.rb              # validations + scopes
  views/
    chats/
      lobby.html.erb        # username + room entry screen
      index.html.erb        # chat room UI
  assets/
    javascripts/
      chat.js               # all client-side logic (polling, rendering, routing)
```

## Design Decisions

- **Polling over WebSockets** — keeps the stack simple; solid_cable is included as a dependency for a future upgrade path
- **Vanilla JS** — no build step for JavaScript; all logic lives in one file (`chat.js`) for easy review
- **No authentication** — username is stored client-side only; fits the scope of a chat demo
- **Server-side render + JS hydration** — page loads fast with server-rendered HTML, then JS corrects message alignment and avatar colors based on the stored username

## Running Tests

```bash
bundle exec rails test
```

## Environment Variables

No `.env` required for development. For production, set:

| Variable | Description |
|---|---|
| `DATABASE_URL` | PostgreSQL connection string |
| `RAILS_MASTER_KEY` | From `config/master.key` |
| `SECRET_KEY_BASE` | Rails secret key |
