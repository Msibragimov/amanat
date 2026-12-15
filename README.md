![Amanat Escrow](docs/banner-amanat.png)

**🇬🇧 English** · [🇷🇺 Русский](README.ru.md)

# Amanat / SafeTrade — P2P Escrow Platform (Central Asia)

**A P2P escrow service protecting digital-goods and freelance deals across Central Asia**, built with a double-entry hold ledger, dynamic anti-recovery warranty holds, WebSocket deal chat, and an independent arbiter workflow.

![FastAPI](https://img.shields.io/badge/FastAPI-009688?logo=fastapi&logoColor=white)
![React](https://img.shields.io/badge/React_18-TypeScript-3178C6?logo=react&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL_16-336791?logo=postgresql&logoColor=white)
![Redis](https://img.shields.io/badge/Redis-DC382D?logo=redis&logoColor=white)
![Docker](https://img.shields.io/badge/Docker_Compose-2496ED?logo=docker&logoColor=white)
![Agile](https://img.shields.io/badge/Process-Agile_%2F_Scrum-D9A441)

> Capstone diploma & *Project Management* team project (5-person cross-functional Scrum team).

---

## Problem & Product Value

A huge share of digital-goods trading in Central Asia (`KZT`, `UZS`, `USD`, `RUB` — game accounts, software keys, subscriptions, freelance deliverables) happens over Instagram and Telegram DMs, creating two chronic risks:
1. **Upfront payment fraud**: seller disappears right after a card transfer.
2. **Delayed account-recovery scam**: seller hands over an account, waits for deal confirmation, and reclaims it 2–3 days later via support tickets.

**Amanat** acts as a neutral escrow agent that holds funds, logs every step inside a real-time deal room, enforces **Trust Tiers (1–3) + dynamic payout holds**, and routes disputes to an arbiter console.

---

## Highlights

- **Double-Entry Escrow Ledger & Warranty Holds**: Funds are frozen on payment (`3–5%` fee model) and governed by Trust Tier warranty hold windows (`docs/feature-payout-hold-and-warranty.md`) so buyers cannot prematurely release locked holds against delayed scams.
- **Real-Time Deal Room (WebSockets + Evidence Uploads)**: Authenticated buyer–seller chat with file/screenshot evidence attachment and automated Telegram notifications.
- **Dispute & Arbiter Dashboard**: Structured evidence timeline and dedicated arbiter UI for impartial resolution (release or refund).
- **Full PM & Agile Artifacts (`docs/`)**: Formal [Project Charter](docs/project-charter.md), risk register, sprint plans, `CONTRIBUTING.md` PR rules, and GitHub Projects Kanban workflow.

---

## Architecture & Deal Lifecycle

```mermaid
flowchart LR
  BUY["Buyer"] -- "1. Fund deal (Sandbox)" --> API["FastAPI REST + WebSockets"]
  API --> LED["PostgreSQL Double-Entry Ledger (Hold)"]
  SEL["Seller"] -- "2. Deliver asset in Deal Chat" --> API
  API <--> REDIS["Redis (Sessions / PubSub / Rate Limit)"]
  API --> TG["Telegram Bot (aiogram 3)"]
  BUY -- "3a. Confirm" --> REL["Warranty Hold -> Payout"]
  BUY -- "3b. Dispute" --> ARB["Arbiter Console (Evidence Review)"]
```

---

## Tech Stack

| Layer | Technology |
| :--- | :--- |
| **Backend** | Python 3.11+, FastAPI (REST + WebSockets), SQLAlchemy 2.0, Pydantic v2, Alembic |
| **Data & Cache** | PostgreSQL 16, Redis |
| **Frontend** | React 18, Vite, TypeScript, Tailwind CSS, Lucide Icons |
| **Notifications & Ops** | Telegram Bot (`aiogram`), Docker & Docker Compose |

---

## My Role (5-Person Agile Team)

| Role | Member | Responsibilities |
| :--- | :--- | :--- |
| **Project Manager & Product Owner** | **Muhammadsaid Ibragimov** | Agile/Scrum coordination, [Project Charter](docs/project-charter.md), risk management, payout-hold specification, GitHub Projects backlog, pitch deck & code contributions |
| **Backend Lead** | Team member | FastAPI core, DB schema, double-entry escrow ledger, payment sandbox, transactional safety |
| **Backend Developer** | Team member | SMS/OTP authentication, WebSocket deal chat, dispute evidence uploads, Telegram bot |
| **Frontend Lead** | Team member | React SPA architecture, deal-creation wizard, status tracker, payment flow |
| **Frontend Developer** | Team member | Real-time deal chat UI, user wallet/history, arbiter dispute dashboard |

---

## Getting Started

### 1. Start PostgreSQL & Redis via Docker
```bash
docker compose up -d
```

### 2. Run Backend (FastAPI)
```bash
cd backend
python -m venv venv
# Windows: .\venv\Scripts\activate
# Linux/macOS: source venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```
Swagger UI docs: `http://localhost:8000/docs`

### 3. Run Frontend (React)
```bash
cd frontend
npm install
npm run dev
```
Web client: `http://localhost:5173`

---

Built with **Muhammadsaid Ibragimov (Onigiri)** · [msibragimov.github.io](https://msibragimov.github.io)
