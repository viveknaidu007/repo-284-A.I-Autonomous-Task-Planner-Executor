# Deployment Guide

## Prerequisites

Before deploying, ensure you have:
- A GitHub account
- A Vercel account (sign up at [vercel.com](https://vercel.com))
- API keys for your chosen AI provider (OpenAI or Anthropic)

## Quick Deploy to Vercel

### Option 1: Deploy via Vercel CLI

1. Install Vercel CLI:
```bash
npm i -g vercel
```

2. Login to Vercel:
```bash
vercel login
```

3. Deploy from the app-router directory:
```bash
cd app-router
vercel
```

4. Follow the prompts and add your environment variables when asked.

### Option 2: Deploy via Vercel Dashboard

1. **Push to GitHub**
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git remote add origin <your-github-repo-url>
   git push -u origin main
   ```

2. **Import in Vercel**
   - Go to [vercel.com/new](https://vercel.com/new)
   - Click "Import Project"
   - Select your GitHub repository
   - Select the `app-router` directory as the root

3. **Configure Environment Variables**
   
   Add the following environment variables in Vercel:
   
   **Required:**
   ```
   AI_PROVIDER=openai
   AI_MODEL=gpt-4o-mini
   OPENAI_API_KEY=<your-openai-key>
   ```
   
   **Optional (for enhanced search):**
   ```
   TAVILY_API_KEY=<your-tavily-key>
   ```

4. **Deploy**
   - Click "Deploy"
   - Wait for the build to complete
   - Your app will be live at `your-project.vercel.app`

## Alternative Deployment Platforms

### Deploy to Railway

1. Visit [railway.app](https://railway.app)
2. Click "Start a New Project"
3. Connect your GitHub repository
4. Add environment variables
5. Deploy

### Deploy to Netlify

1. Visit [netlify.com](https://netlify.com)
2. Click "Add new site" → "Import an existing project"
3. Connect your GitHub repository
4. Configure build settings:
   - Build command: `pnpm build`
   - Publish directory: `.next`
5. Add environment variables
6. Deploy

### Self-Hosted (VPS/Docker)

1. **Build the application:**
```bash
pnpm install
pnpm build
```

2. **Create a `.env` file with your keys**

3. **Start the production server:**
```bash
pnpm start
```

4. **Use a process manager (PM2):**
```bash
npm install -g pm2
pm2 start npm --name "ai-agent" -- start
pm2 save
pm2 startup
```

5. **Set up a reverse proxy (Nginx):**
```nginx
server {
    listen 80;
    server_name your-domain.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

## Environment Variables Reference

### Required Variables

| Variable | Description | Example |
|----------|-------------|---------|
| `AI_PROVIDER` | AI provider to use | `openai` or `anthropic` |
| `AI_MODEL` | Model to use | `gpt-4o-mini` or `claude-3-5-sonnet-20241022` |
| `OPENAI_API_KEY` | OpenAI API key | `sk-...` |
| `ANTHROPIC_API_KEY` | Anthropic API key | `sk-ant-...` |

### Optional Variables

| Variable | Description | Example |
|----------|-------------|---------|
| `TAVILY_API_KEY` | Tavily search API key | `tvly-...` |
| `SERPAPI_API_KEY` | SerpAPI key | `...` |
| `GOOGLE_GENERATIVE_AI_API_KEY` | Google AI key | `...` |

## Getting API Keys

### OpenAI
1. Visit [platform.openai.com](https://platform.openai.com)
2. Sign up or log in
3. Go to API Keys section
4. Click "Create new secret key"
5. Copy the key (you won't see it again!)

### Anthropic
1. Visit [console.anthropic.com](https://console.anthropic.com)
2. Sign up or log in
3. Go to API Keys
4. Click "Create Key"
5. Copy the key

### Tavily (Optional, for better search)
1. Visit [tavily.com](https://tavily.com)
2. Sign up for an account
3. Get your API key from the dashboard
4. Add to environment variables

## Post-Deployment Checklist

- [ ] Verify environment variables are set correctly
- [ ] Test with a simple goal (e.g., "Calculate 2+2")
- [ ] Test with a search-based goal
- [ ] Check real-time streaming updates work
- [ ] Verify error handling (try an invalid goal)
- [ ] Test on mobile devices
- [ ] Check browser console for errors
- [ ] Monitor API usage and costs

## Troubleshooting

### Build Errors

**Error: Cannot find module**
- Solution: Run `pnpm install` to ensure all dependencies are installed

**TypeScript errors**
- Solution: Run `pnpm build` locally to check for type errors before deploying

### Runtime Errors

**"Failed to generate plan"**
- Check that AI_PROVIDER and AI_MODEL are set correctly
- Verify your API key is valid
- Check API rate limits

**"Search failed"**
- This is normal without search API keys (uses mock data)
- Add TAVILY_API_KEY or SERPAPI_API_KEY for real search

**Streaming not working**
- Ensure your hosting platform supports Server-Sent Events
- Check browser compatibility

## Performance Tips

1. **Use Edge Runtime** (where supported):
   - Faster cold starts
   - Lower latency
   - Better scalability

2. **Monitor Costs**:
   - Track API usage
   - Set up billing alerts
   - Use cheaper models for development

3. **Optimize Images**:
   - Use Next.js Image component
   - Compress assets

4. **Enable Caching**:
   - Cache API responses where appropriate
   - Use SWR or React Query for data fetching

## Support

If you encounter issues:
1. Check the [GitHub Issues](https://github.com/your-repo/issues)
2. Review the main README
3. Check environment variable configuration
4. Verify API keys are correct

---

For more information, see the main [README.md](./README.md)
