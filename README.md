# AI Project Manager

A smart project management platform where AI helps you create tasks, analyze project health, and prioritize work.

## Features

- 📋 Kanban board with drag-friendly task management
- 🤖 AI task generation — describe a feature, AI creates the tasks
- 📊 Project health analysis with risk detection
- 👥 Team collaboration with task assignment
- 🎯 Priority management (high/medium/low)
- 🔐 Authentication with NextAuth.js

## Tech Stack

- **Framework**: Next.js 14 App Router
- **AI**: OpenAI GPT-4o
- **Database**: Prisma + SQLite
- **Auth**: NextAuth.js credentials
- **Styling**: Tailwind CSS

## Setup

```bash
git clone https://github.com/itswaseemsajjad/ai-project-manager
cd ai-project-manager
npm install
cp .env.example .env
# Add your OPENAI_API_KEY to .env
npx prisma db push
npm run db:seed    # Creates demo project + users
npm run dev
```

Open http://localhost:3000

## Demo Credentials

- Email: alice@example.com / password123
- Email: bob@example.com / password123
