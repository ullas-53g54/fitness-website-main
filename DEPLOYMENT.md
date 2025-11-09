# Ullas Fitness - Deployment Guide

Your fitness website is now ready to deploy! Follow these steps based on your hosting choice.

## Option 1: Deploy to Vercel (Recommended)

### Prerequisites
- GitHub account
- Vercel account (free)
- Your fitness website code pushed to GitHub

### Steps

1. **Push to GitHub**
\`\`\`bash
git add .
git commit -m "Ullas Fitness website ready for deployment"
git push origin main
\`\`\`

2. **Connect to Vercel**
   - Go to https://vercel.com
   - Click "Add New..." → "Project"
   - Select your GitHub repository
   - Click "Import"

3. **Configure Environment Variables**
   - In Vercel project settings, go to **Settings > Environment Variables**
   - Add the following variables:
\`\`\`
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key_here
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key_here
NODE_ENV=production
PORT=3000
\`\`\`

4. **Deploy**
   - Click "Deploy"
   - Wait for deployment to complete
   - Your site is now live! 🎉

### Your Deployment URL
Once deployed, Vercel will give you a URL like:
\`https://ullas-fitness-abc123.vercel.app\`

---

## Option 2: Deploy to Render

### Steps

1. **Connect Repository**
   - Go to https://render.com
   - Click "New" → "Web Service"
   - Connect your GitHub repo

2. **Configure**
   - Name: `ullas-fitness`
   - Environment: `Node`
   - Build Command: `npm install`
   - Start Command: `npm start`

3. **Add Environment Variables**
   - Go to **Environment** section
   - Add all Supabase credentials

4. **Deploy**
   - Click "Create Web Service"
   - Render will build and deploy automatically

---

## Option 3: Deploy to Heroku

### Steps

1. **Install Heroku CLI**
\`\`\`bash
npm install -g heroku
heroku login
\`\`\`

2. **Create Heroku App**
\`\`\`bash
heroku create ullas-fitness
\`\`\`

3. **Set Environment Variables**
\`\`\`bash
heroku config:set SUPABASE_URL=https://your-project.supabase.co
heroku config:set SUPABASE_SERVICE_ROLE_KEY=your_key_here
heroku config:set NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
heroku config:set NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key_here
heroku config:set NODE_ENV=production
\`\`\`

4. **Deploy**
\`\`\`bash
git push heroku main
\`\`\`

---

## Post-Deployment Checklist

After deploying, verify everything works:

- [ ] Website loads without errors
- [ ] Workout logging form displays correctly
- [ ] Can log a workout successfully
- [ ] Stats update in real-time
- [ ] Dark mode toggle works
- [ ] Images load properly
- [ ] Mobile responsive design works

### Test Workout Logging
1. Visit your deployed website
2. Fill in the workout form
3. Log a workout
4. Verify success message appears
5. Check stats update immediately

### Verify Database Connection
1. Open browser DevTools (F12)
2. Go to Console tab
3. Click ⚡ icon in bottom-right
4. Click "Test API" button
5. Should see "API Status: ok | Database: connected"

---

## Domain Setup

### Add Custom Domain to Vercel
1. Go to your Vercel project settings
2. Click **Domains**
3. Add your custom domain (e.g., ullasfitness.com)
4. Follow DNS configuration steps
5. Domain will be live in 5-10 minutes

---

## Monitoring & Logs

### View Logs
**Vercel:**
- Go to project → Deployments → Select deployment → View logs

**Render:**
- Go to Dashboard → Your service → Logs section

**Heroku:**
\`\`\`bash
heroku logs --tail
\`\`\`

### Monitor Performance
- Check database queries in Supabase dashboard
- Monitor error rates and response times
- Set up alerts for downtime

---

## Updating Your Website

After deployment, to make changes:

1. Update files locally
2. Test with `npm run dev`
3. Push to GitHub:
\`\`\`bash
git add .
git commit -m "Update fitness website"
git push origin main
\`\`\`

4. Automatic redeployment happens on Vercel/Render
5. Changes live in 1-2 minutes

---

## Troubleshooting

### Blank Page After Deploy
- Check browser console for errors (F12)
- Verify environment variables are set
- Check Vercel/Render logs for runtime errors
- Restart deployment

### "Cannot connect to database"
- Verify SUPABASE_URL is correct (no trailing slash)
- Check SUPABASE_SERVICE_ROLE_KEY is complete (no truncation)
- Verify Supabase project is running
- Test connection locally first

### Images Not Loading
- Check image files exist in `/public/` directory
- Verify file paths in HTML are correct
- Images should be at `/male-fitness-trainer.png`, etc.
- Commit image files to Git

### Slow Performance
- Check Supabase query performance
- Review response times in logs
- Consider adding caching
- Optimize database indexes

---

## Scaling for More Users

As your user base grows:

1. **Monitor Database**
   - Check Supabase usage in dashboard
   - Consider upgrading plan if needed
   - Add more indexes for frequently queried fields

2. **Optimize API**
   - Add response caching with Redis
   - Implement rate limiting
   - Use CDN for static assets (Vercel does this automatically)

3. **Enable Analytics**
   - Track user behavior
   - Monitor performance metrics
   - Use Vercel Analytics or similar

---

## Support

If you encounter issues:

1. Check deployment logs first
2. Verify all environment variables
3. Test API endpoint with curl/Postman
4. Check Supabase database status
5. Review browser console errors
6. Contact hosting provider support

---

**Your Ullas Fitness website is now deployed and ready for users!** 🎉

For questions or updates, refer to SETUP.md for detailed configuration options.
