# 🧾 ReceiptAI — AI-Powered Receipt Tracker

Full-stack Next.js 14 app with **custom JWT auth**, **MongoDB + Mongoose**, **OpenAI GPT-4o**, **Inngest background jobs**, and **UploadThing** file storage. No Prisma, no Clerk.

---

## 🚀 Quick Start

```bash
# 1. Install (npm or pnpm both work)
pnpm install

# 2. Configure environment
cp .env .env.local
# Edit .env.local — add JWT_SECRET, OPENAI_API_KEY, UPLOADTHING keys, INNGEST keys
# MongoDB URI is already set

# 3. Run
pnpm dev              # Terminal 1 — Next.js
pnpm inngest-dev      # Terminal 2 — Inngest background jobs
```

Open http://localhost:3000 → redirects to /login → register → /dashboard

---

## 🔑 Environment Variables

| Variable | Required | Get from |
|----------|----------|----------|
| `MONGODB_URI` | ✅ Pre-filled | Already set to your Atlas cluster |
| `JWT_SECRET` | ✅ | `node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"` |
| `OPENAI_API_KEY` | ✅ | https://platform.openai.com/api-keys |
| `UPLOADTHING_SECRET` | ✅ | https://uploadthing.com |
| `UPLOADTHING_APP_ID` | ✅ | UploadThing dashboard |
| `INNGEST_EVENT_KEY` | ⚡ Prod only | https://inngest.com |
| `INNGEST_SIGNING_KEY` | ⚡ Prod only | Inngest dashboard |

---

## 🏗️ Stack

| Layer | Tech |
|-------|------|
| Framework | Next.js 14 App Router |
| Language | TypeScript |
| Database | MongoDB Atlas + Mongoose |
| Auth | Custom JWT (jose) + bcryptjs |
| AI / OCR | OpenAI GPT-4o Vision |
| File Storage | UploadThing |
| Background Jobs | Inngest |
| Charts | Recharts |
| UI | Tailwind CSS + shadcn/ui primitives |

---

## 📁 Structure

```
app/
  login/            ← login page
  register/         ← register page
  dashboard/        ← main dashboard
  receipts/         ← receipts list + detail
  analytics/        ← charts page
  upload/           ← upload page
  settings/         ← profile + password
  api/
    auth/           ← login, register, logout, me, profile, password
    receipts/       ← list + CRUD
    upload/         ← register file + trigger Inngest
    analytics/      ← aggregated spending data
    uploadthing/    ← file storage handler
    inngest/        ← background job handler

lib/
  mongodb/          ← Mongoose connection singleton
  models/           ← User.ts, Receipt.ts (items embedded)
  auth/             ← JWT sign/verify, cookie helpers
  ai/               ← GPT-4o structured extraction
  ocr/              ← GPT-4o Vision OCR
  inngest/          ← background pipeline (5 steps)
  uploadthing/      ← file router
  utils/            ← cn, formatCurrency, CATEGORIES, etc.

contexts/
  AuthContext.tsx   ← global auth state (no Clerk)
```

---

## 🔄 Auth Flow

```
Register → POST /api/auth/register
         → bcrypt.hash(password, 12)
         → User.create({ name, email, passwordHash })
         → signToken(userId, email, name)  [jose JWT, HS256]
         → setAuthCookie(token)            [httpOnly, 7 days]
         → redirect /dashboard

Login    → POST /api/auth/login
         → bcrypt.compare(password, hash)
         → signToken → setAuthCookie → redirect /dashboard

Middleware → reads rt_token cookie → jwtVerify → allow/redirect
```

---

## ⚙️ Receipt Processing Pipeline (Inngest)

```
Upload file → UploadThing CDN
           → POST /api/upload → Receipt(PENDING) in MongoDB
           → inngest.send("receipt/uploaded")
                ↓ background
           1. Mark PROCESSING
           2. GPT-4o Vision OCR → raw text
           3. GPT-4o extract → merchant, total, items, category
           4. Duplicate check (same merchant+date+total)
           5. Save all data → Mark PROCESSED
```
