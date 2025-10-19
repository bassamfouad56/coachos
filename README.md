# CoachOS - AI-Powered Coaching Platform

> Transform how coaches track client progress, leverage AI insights, and build their brand.

---

## 🎯 Vision

CoachOS is a multi-tenant SaaS platform enabling coaches across all industries (fitness, nutrition, wellness) to:

- **Track unlimited clients** with comprehensive progress monitoring
- **Leverage AI insights** powered by local LLMs (Ollama) for pattern recognition
- **Build their brand** with public profile pages and SEO optimization
- **Scale their business** with tools for client management and analytics

**Future**: Marketplace for selling programs/meal plans + print-on-demand merch.

---

## 🚀 Current Status: Foundation Complete

✅ **What's Done**:
- Next.js 15 project setup
- Database schema (Prisma + PostgreSQL + pgvector)
- Core utilities and validation schemas
- Environment configuration
- shadcn/ui components

🔄 **In Progress**: NextAuth.js setup, API routes, UI components

---

## 🏁 Quick Start

### Prerequisites
- Node.js 20+
- pnpm (`npm install -g pnpm`)
- PostgreSQL 14+ with pgvector
- Ollama (Mac Mini already configured at `http://100.111.21.66:11434`)

### Installation

```bash
# Install dependencies
pnpm install

# Set up environment
cp .env.example .env.local
# Edit .env.local with your credentials

# Set up database (requires PostgreSQL with pgvector)
pnpm prisma migrate dev

# Generate Prisma Client
pnpm prisma generate

# Run development server
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000)

---

## 🛠️ Tech Stack

- **Frontend**: Next.js 15, TypeScript, Tailwind CSS, shadcn/ui
- **Backend**: PostgreSQL, Prisma, NextAuth.js
- **AI**: Ollama (Llama 3 on Mac Mini)
- **Payments**: Stripe
- **Email**: Resend + React Email
- **Hosting**: Vercel

---

## 📦 Project Structure

```
src/
├── app/              # Next.js App Router
├── components/       # React components
├── lib/              # Core utilities
│   ├── db.ts         # Prisma client
│   ├── utils.ts      # Helper functions
│   ├── validations.ts # Zod schemas
│   └── constants.ts  # App constants
├── hooks/            # Custom hooks
└── types/            # TypeScript types

prisma/
├── schema.prisma     # Database models
└── migrations/       # DB migrations
```

---

## 📚 Next Steps

1. Configure PostgreSQL with pgvector
2. Set up Stripe products/prices
3. Configure NextAuth.js
4. Build coach onboarding flow
5. Create dashboard components

See full roadmap in project plan above.

---

## 🤝 Resources

- **Mac Mini Ollama**: `http://100.111.21.66:11434`
- **Prisma Studio**: `pnpm prisma studio`
- **Stripe Dashboard**: [https://dashboard.stripe.com](https://dashboard.stripe.com)

---

Built with Next.js 15 + TypeScript + Prisma
