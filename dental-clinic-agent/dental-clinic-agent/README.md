# Dental Clinic AI Voice Agent — Dashboard

A Next.js dashboard for managing your Omnidimension voice AI agent that handles dental appointment booking calls.

## Features
- Dispatch outbound appointment calls
- Live call status tracking
- Agent configuration overview
- Appointment log

## Deploy to Vercel (3 steps)

### 1. Push to GitHub
```bash
git init
git add .
git commit -m "Initial commit"
git remote add origin https://github.com/YOUR_USERNAME/dental-clinic-agent.git
git push -u origin main
```

### 2. Deploy on Vercel
1. Go to [vercel.com](https://vercel.com) → New Project
2. Import your GitHub repo
3. Add environment variable:
   - `OMNIDIMENSION_API_KEY` → your Omnidimension API key

### 3. Done!
Your dashboard will be live at `https://your-project.vercel.app`

## Local Development
```bash
cp .env.example .env.local
# Add your OMNIDIMENSION_API_KEY to .env.local
npm install
npm run dev
```

## Getting your Omnidimension API Key
Go to: Omnidimension Dashboard → Settings → API Keys → Copy key

## Agent ID
Your dental clinic agent ID is: **196517**
