# Ullas Fitness - Complete Setup Guide

This guide walks you through setting up the Ullas Fitness website with Supabase backend database.

## Quick Start (5 minutes)

### Step 1: Create Supabase Project
1. Go to [supabase.com](https://supabase.com) and sign up (free tier)
2. Click "New Project"
3. Enter project name: `ullas-fitness`
4. Set a strong password
5. Wait for project to initialize (2-3 minutes)

### Step 2: Create Database Tables
1. Open your Supabase project dashboard
2. Go to **SQL Editor** (left sidebar)
3. Click **New Query**
4. Copy and paste contents from `scripts/001_create_fitness_schema.sql`
5. Click **Run** button
6. Click **New Query** again
7. Copy and paste contents from `scripts/002_create_rls_policies.sql`
8. Click **Run** button

✅ Your database is now ready!

### Step 3: Get API Keys
1. In Supabase, go to **Settings > API** (left sidebar)
2. Copy these values:
   - **Project URL** - This is `SUPABASE_URL`
   - **Service Role Key** - This is `SUPABASE_SERVICE_ROLE_KEY` (keep secret!)
   - **Anon Public Key** - This is `NEXT_PUBLIC_SUPABASE_ANON_KEY`

### Step 4: Configure Environment Variables
1. Create a `.env` file in the project root (copy from `.env.example`)
2. Add your Supabase credentials:
\`\`\`env
SUPABASE_URL=https://your-project-id.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key-here
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
PORT=3000
NODE_ENV=development
\`\`\`

### Step 5: Install and Run
\`\`\`bash
# Install dependencies
npm install

# Start the server
npm run dev

# Visit http://localhost:3000 in your browser
\`\`\`

✅ You're done! The fitness website is now running!

---

## Testing the Setup

### Test Logging a Workout
1. Open http://localhost:3000
2. Fill in the form:
   - Activity: Select "Running"
   - Duration: 30 minutes
   - Weight: 70 kg
   - Name: Your name (optional)
3. Click "Calculate & Log Workout"
4. You should see a success message
5. Stats should update in real-time

### Verify Database
1. In Supabase, go to **Table Editor** (left sidebar)
2. Click on `workouts` table
3. You should see your logged workout row

### Debug Issues
1. Open browser **Dev Tools** (F12)
2. Go to **Console** tab
3. Click the ⚡ icon in bottom-right corner
4. Click "Test API" button
5. You should see: "API Status: ok | Database: connected"

If you see errors:
- Check that `.env` values are correct (no spaces, exact values)
- Verify Supabase project is running
- Check RLS policies are applied correctly
- Look at browser console for error messages

---

## Deployment to Vercel

### 1. Push to GitHub
\`\`\`bash
git add .
git commit -m "Initial Ullas Fitness setup"
git push origin main
\`\`\`

### 2. Deploy on Vercel
1. Go to [vercel.com](https://vercel.com)
2. Click "New Project"
3. Select your GitHub repository
4. Click "Import"

### 3. Add Environment Variables
1. In Vercel deployment settings, go to **Settings > Environment Variables**
2. Add these variables:
   - `SUPABASE_URL` = your-supabase-url
   - `SUPABASE_SERVICE_ROLE_KEY` = your-service-role-key
   - `NEXT_PUBLIC_SUPABASE_URL` = your-supabase-url
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY` = your-anon-key
   - `NODE_ENV` = production

⚠️ **IMPORTANT:** Never commit `.env` file to GitHub! Add to `.gitignore`

### 4. Deploy
1. Click "Deploy"
2. Wait for deployment to complete
3. Visit your live website!

---

## API Endpoints Reference

All endpoints are available at `/api/`

### Log Workout
\`\`\`
POST /api/workouts
Content-Type: application/json

{
  "activity": "running",
  "duration_minutes": 30,
  "weight_kg": 70,
  "user_name": "John",
  "userId": "user_123",
  "caloriesBurned": 300
}
\`\`\`

### Get User Stats
\`\`\`
GET /api/stats?userId=user_123
\`\`\`

Response:
\`\`\`json
{
  "success": true,
  "data": {
    "totalWorkouts": 5,
    "totalMinutes": 150,
    "totalCalories": 1500
  }
}
\`\`\`

### Get User Aggregates
\`\`\`
GET /api/user-aggregates
\`\`\`

Response:
\`\`\`json
{
  "success": true,
  "data": [
    ["user_123", 5],
    ["user_456", 3],
    ["anonymous", 2]
  ]
}
\`\`\`

### Health Check
\`\`\`
GET /api/health
\`\`\`

Response:
\`\`\`json
{
  "status": "ok",
  "message": "Ullas Fitness API is running",
  "database": "connected"
}
\`\`\`

---

## Troubleshooting

### "Database connection failed"
- [ ] Check `.env` file has SUPABASE_URL
- [ ] Verify Supabase project is running
- [ ] Check network connection
- [ ] Restart the server: `npm run dev`

### "Workouts not saving"
- [ ] Open Dev Tools (F12)
- [ ] Check Console for error messages
- [ ] Click ⚡ and run "Test API"
- [ ] Verify RLS policies in Supabase

### "RLS policy error"
- [ ] Go to Supabase > SQL Editor
- [ ] Run `scripts/002_create_rls_policies.sql` again
- [ ] Make sure all policies show in Settings > RLS Policies

### "Stats not updating"
- [ ] Refresh the page
- [ ] Check browser console for errors
- [ ] Verify user_id is being sent in requests
- [ ] Check Supabase table has data

### "Images not loading"
- [ ] Check image files exist in `/public/` directory
- [ ] Verify file paths in `public/index.html`
- [ ] Check browser console for 404 errors

---

## File Structure

\`\`\`
ullas-fitness/
├── public/
│   ├── index.html                    # Main website
│   ├── male-fitness-trainer.png      # Trainer images
│   ├── female-fitness-trainer-running.jpg
│   ├── diverse-yoga-instructor.png
│   ├── assets/
│   │   ├── css/
│   │   │   └── main.css             # Website styles
│   │   └── js/
│   │       ├── app.js               # Frontend logic
│   │       └── supabase-client.js    # Supabase helper
├── scripts/
│   ├── 001_create_fitness_schema.sql    # Database setup
│   └── 002_create_rls_policies.sql      # Security policies
├── server.js                        # Express backend
├── package.json
├── .env                            # Environment variables (SECRET - don't commit!)
├── .env.example                    # Template for .env
├── .gitignore
├── SETUP.md                        # This file
└── README.md                       # Project documentation
\`\`\`

---

## Next Steps

After setup is complete:

1. **Customize Trainers** - Edit trainer names and bio in `scripts/001_create_fitness_schema.sql`
2. **Add More Exercises** - Expand MET_VALUES in `public/assets/js/app.js`
3. **Branding** - Change colors in `public/assets/css/main.css`
4. **Add Authentication** - Use Supabase Auth for user accounts
5. **Deploy** - Follow Vercel deployment steps above

---

## Support & Resources

- **Supabase Docs**: https://supabase.com/docs
- **Express.js Docs**: https://expressjs.com
- **Tailwind CSS**: https://tailwindcss.com
- **Issues**: Check browser console and Supabase logs

---

**Congratulations! 🎉 Your fitness website is now live and connected to Supabase!**
