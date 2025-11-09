# Ullas Fitness - Workout Tracking Website

A modern fitness tracking website with real-time stats, trainer profiles, and calorie burn calculations powered by Supabase backend.

## Features

- 🏋️ **Workout Logging** - Track workouts with activity type, duration, and weight
- 📊 **Real-time Stats** - View total workouts, minutes, and calories burned
- 👥 **User Aggregates** - See how many workouts logged by other users
- 🎯 **Exercise Programs** - Beginner, Intermediate, and Advanced workout plans
- 👨‍🏫 **Trainer Profiles** - Meet elite fitness trainers
- 🌙 **Dark Mode** - Toggle between light and dark themes
- 📱 **Responsive Design** - Works perfectly on mobile, tablet, and desktop

## Tech Stack

- **Frontend**: HTML5, Tailwind CSS, Vanilla JavaScript
- **Backend**: Node.js/Express
- **Database**: Supabase (PostgreSQL)
- **Hosting**: Vercel (recommended)

## Setup Instructions

### 1. Prerequisites

- Node.js 16+
- npm or yarn
- Supabase account (free tier available at supabase.com)

### 2. Clone and Install

\`\`\`bash
git clone <your-repo-url>
cd ullas-fitness
npm install
\`\`\`

### 3. Setup Supabase

1. Create a new project at [supabase.com](https://supabase.com)
2. Go to **SQL Editor** and run the migration scripts:
   - Run `scripts/001_create_fitness_schema.sql`
   - Run `scripts/002_create_rls_policies.sql`

3. Get your credentials:
   - Go to **Settings > API**
   - Copy `Project URL` and `Service Role Key` (keep this secret!)
   - Copy `Project URL` and `Anon Key` (public key for frontend)

### 4. Configure Environment Variables

Create a `.env` file in the root directory:

\`\`\`env
# Supabase Configuration
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key_here
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key_here

# Server Configuration
PORT=3000
NODE_ENV=development
\`\`\`

### 5. Run the Server

**Development:**
\`\`\`bash
npm run dev
\`\`\`

**Production:**
\`\`\`bash
npm start
\`\`\`

The website will be available at `http://localhost:3000`

## API Endpoints

### Workouts
- `POST /api/workouts` - Log a new workout
- `GET /api/workouts?userId=<userId>` - Get user's workouts

### Stats
- `GET /api/stats?userId=<userId>` - Get user's statistics

### User Aggregates
- `GET /api/user-aggregates` - Get all users' workout counts

### Trainers
- `GET /api/trainers` - Get all trainers

### Health
- `GET /api/health` - Check API status

## Database Schema

### Tables

**workouts**
- `id` (UUID, primary key)
- `user_id` (UUID, foreign key)
- `activity` (TEXT) - Type of exercise
- `duration_minutes` (NUMERIC)
- `weight_kg` (NUMERIC)
- `calories_burned` (NUMERIC)
- `created_at` (TIMESTAMP)
- `updated_at` (TIMESTAMP)

**profiles**
- `id` (UUID, primary key)
- `username` (TEXT, unique)
- `created_at` (TIMESTAMP)
- `updated_at` (TIMESTAMP)

**trainers**
- `id` (UUID, primary key)
- `name` (TEXT)
- `specialty` (TEXT)
- `bio` (TEXT)
- `created_at` (TIMESTAMP)

## Calorie Calculation Formula

Calories burned = (MET value × Weight in kg × Duration in minutes) / 60

**MET Values:**
- Running: 12
- Cycling: 8
- Weight Training: 6
- Yoga: 2.5
- Brisk Walking: 3.5

## Project Structure

\`\`\`
ullas-fitness/
├── public/
│   ├── index.html              # Main website
│   ├── assets/
│   │   ├── css/main.css        # Styling
│   │   └── js/
│   │       ├── app.js          # Main app logic
│   │       └── supabase-client.js
│   ├── male-fitness-trainer.png
│   ├── female-fitness-trainer-running.jpg
│   └── diverse-yoga-instructor.png
├── scripts/
│   ├── 001_create_fitness_schema.sql
│   └── 002_create_rls_policies.sql
├── server.js                   # Express backend
├── .env.example               # Environment variables template
├── package.json
└── README.md
\`\`\`

## Development Workflow

1. **Log a Workout**: Fill in activity, duration, and weight, then click "Calculate & Log Workout"
2. **View Stats**: See real-time updates of total workouts, minutes, and calories
3. **Theme Toggle**: Click the moon/sun icon to switch themes
4. **Dev Panel**: Click ⚡ icon to access developer tools

## Deployment

### Deploy to Vercel

1. Push code to GitHub
2. Go to [vercel.com](https://vercel.com)
3. Click "New Project" and select your repository
4. Add environment variables (from `.env`)
5. Deploy

### Important: Set Environment Variables in Vercel

Go to **Settings > Environment Variables** and add:
- `SUPABASE_URL`
- `SUPABASE_SERVICE_ROLE_KEY`
- `NODE_ENV=production`

## Troubleshooting

**API Error or Database not connected:**
- Check `.env` file has correct Supabase credentials
- Verify Supabase project is running
- Check RLS policies are correctly set
- Review browser console for error messages

**Workouts not saving:**
- Open browser DevTools (F12)
- Click ⚡ Dev Panel
- Click "Test API" to verify connection
- Check Supabase dashboard for data

**Images not loading:**
- Ensure image files exist in `public/` directory
- Check file paths in `index.html`

## License

MIT License - Feel free to use and modify

## Support

For issues and questions, create a GitHub issue or contact support.

---

Built with ❤️ for fitness enthusiasts
