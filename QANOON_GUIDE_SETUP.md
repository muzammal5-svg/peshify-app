# Qanoon Guide - Setup Checklist

## Overview
Qanoon Guide is an AI-powered legal research assistant that uses:
- **Pinecone** for vector database (law search)
- **Google Gemini API** for LLM (answer generation)
- **Supabase** for database and edge functions

---

## ✅ REQUIRED SETUP STEPS

### Step 1: Supabase Database Migrations
Check if these tables exist in your Supabase:
```sql
- qg_chats
- qg_messages
- qg_usage
- qg_sources
```

**Status:** Check Supabase Dashboard → SQL Editor → Run queries to verify

---

### Step 2: Pinecone Vector Database Setup

**What you need:**
1. Create account at: https://www.pinecone.io
2. Create a new **Index** with:
   - Dimension: `384` (for all-MiniLM-L6-v2 model)
   - Metric: `cosine`
3. Get these values:
   - `PINECONE_API_KEY` - from API Keys section
   - `PINECONE_INDEX_HOST` - from Index details (e.g., `index-name.svc.us-east-1-aws.pinecone.io`)

**Data to upload:**
- Pakistani federal laws (CSV format)
- Section embeddings
- Metadata with law names and years

---

### Step 3: Google Gemini API Setup

**What you need:**
1. Go to: https://ai.google.dev/
2. Create a new API key
3. Enable Gemini API (usually auto-enabled)
4. Get: `LLM_API_KEY`

---

### Step 4: Set Environment Variables

#### Local Development (`.env.local`)
```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
NEXT_PUBLIC_QANOON_GUIDE_ENABLED=true
```

#### Supabase Edge Function Secrets
Go to: **Supabase Dashboard → Edge Functions → qanoon-guide → Settings**

Add these secrets:
```
PINECONE_API_KEY = <your-pinecone-api-key>
PINECONE_INDEX_HOST = <your-pinecone-host>
LLM_API_KEY = <your-gemini-api-key>
LLM_PROVIDER = Gemini
LLM_MODEL = gemini-3.1-flash-lite
LLM_BASE_URL = https://generativelanguage.googleapis.com/v1beta/openai/chat/completions
MIN_SCORE = 0.30
QG_DAILY_LIMIT = 50
```

#### Vercel Deployment
Go to: **Vercel Dashboard → peshify-app → Settings → Environment Variables**

Add:
```
NEXT_PUBLIC_QANOON_GUIDE_ENABLED = true
```

---

## 🔍 VERIFICATION CHECKLIST

- [ ] Supabase tables `qg_chats`, `qg_messages` created
- [ ] Pinecone account & index created
- [ ] Pinecone API key & host obtained
- [ ] Google Gemini API key obtained
- [ ] Environment variables set locally (`.env.local`)
- [ ] Supabase edge function secrets configured
- [ ] Vercel environment variable set
- [ ] Deployment redployed

---

## 🧪 TESTING

### Local Test
```bash
cd d:\dairylex\web
npm run dev
```

Navigate to: `http://localhost:3000/qanoon-guide`

### Live Test
Navigate to: `https://your-production-url.com/qanoon-guide`

---

## ❌ TROUBLESHOOTING

**Error: "The answering service is unavailable"**
- Missing environment variables in Supabase Edge Function
- Invalid Pinecone credentials
- Invalid Gemini API key

**Error: "Service configuration missing"**
- One of PINECONE_API_KEY, PINECONE_INDEX_HOST, or LLM_API_KEY not set

**Edge function not responding:**
- Check Supabase logs: **Functions → qanoon-guide → Logs**

---

## 📋 CURRENT STATUS

- ✅ Code deployed to GitHub (feature/qanoon-guide → main)
- ✅ Vercel deployment merged to main
- ✅ Improved error messages in edge function
- ⏳ **URGENT - BLOCKING:** Set up Pinecone & Gemini API credentials
- ⏳ **URGENT - BLOCKING:** Configure Supabase edge function secrets

---

## 🔴 CURRENT ERROR

**Error:** "Function configuration is missing: PINECONE_API_KEY, PINECONE_INDEX_HOST, LLM_API_KEY"

**Reason:** Supabase Edge Function cannot find these secrets in environment variables.

**What's needed from you (URGENT):**
1. **PINECONE_API_KEY** - Your Pinecone API Key
2. **PINECONE_INDEX_HOST** - Your Pinecone Index Host (e.g., `index-name-xxxxx.svc.us-east-1-aws.pinecone.io`)
3. **LLM_API_KEY** - Your Google Gemini API Key (or OpenAI if configured)

**Note:** These values should already exist if Qanoon Guide was working before code push!

---

## 🚀 QUICK FIX (5 minutes)

1. Go to: **Supabase Dashboard → Functions → qanoon-guide → Settings**
2. Add these environment variables (Secret):
   ```
   PINECONE_API_KEY = <paste-value-here>
   PINECONE_INDEX_HOST = <paste-value-here>
   LLM_API_KEY = <paste-value-here>
   ```
3. Save & Redeploy
4. Test: Qanoon Guide should work immediately

---

