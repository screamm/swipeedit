# SwipeEdit - Cloudflare Pages Deployment Guide

## 🚀 Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Setup environment
cp .env.example .env
# Edit .env with your production values

# 3. Build for production
npm run build

# 4. Deploy to Cloudflare
npm run deploy:cloudflare
```

---

## 📋 Pre-Deployment Checklist

### ✅ Environment Setup
- [ ] Copy `.env.example` to `.env`
- [ ] Generate secure JWT_SECRET: `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`
- [ ] Generate secure SESSION_SECRET: `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`
- [ ] Configure API_URL for production
- [ ] Setup Sentry DSN (optional but recommended)

### ✅ Code Quality
- [ ] Run `npm run lint` and fix all errors
- [ ] Run `npm run type-check` to verify TypeScript
- [ ] Test build locally with `npm run build`
- [ ] Preview build with `npm run preview`

### ✅ Security
- [ ] All secrets moved to environment variables
- [ ] No console.logs in production build
- [ ] Security headers configured in `_headers`
- [ ] CSRF protection enabled
- [ ] Rate limiting implemented

---

## 🔧 Installation Steps

### 1. Install Additional Dependencies

```bash
npm install crypto-js @sentry/react
npm install -D @types/crypto-js wrangler terser rollup-plugin-visualizer babel-plugin-transform-remove-console
```

### 2. Update Main Files

**Replace `src/main.tsx` with `src/main.production.tsx`:**
```bash
mv src/main.tsx src/main.backup.tsx
mv src/main.production.tsx src/main.tsx
```

**Replace `src/App.tsx` with `src/App.lazy.tsx`:**
```bash
mv src/App.tsx src/App.backup.tsx
mv src/App.lazy.tsx src/App.tsx
```

**Use production vite config:**
```bash
mv vite.config.ts vite.config.backup.ts
mv vite.config.production.ts vite.config.ts
```

**Update package.json:**
```bash
cp package.production.json package.json
npm install
```

### 3. Update Environment Configuration

Create `.env` from `.env.example`:
```bash
cp .env.example .env
```

**Generate Secrets:**
```bash
# JWT Secret
node -e "console.log('VITE_JWT_SECRET=' + require('crypto').randomBytes(32).toString('hex'))"

# Session Secret
node -e "console.log('VITE_SESSION_SECRET=' + require('crypto').randomBytes(32).toString('hex'))"
```

**Production `.env` example:**
```env
VITE_API_URL=https://api.swipeedit.com/v1
VITE_APP_VERSION=1.0.0
VITE_JWT_SECRET=your-generated-jwt-secret-here
VITE_SESSION_SECRET=your-generated-session-secret-here
VITE_ENABLE_ANALYTICS=true
VITE_ENABLE_MONITORING=true
VITE_SENTRY_DSN=https://your-sentry-dsn@sentry.io/project-id
```

---

## ☁️ Cloudflare Pages Deployment

### Option 1: Wrangler CLI (Recommended)

```bash
# Install Wrangler globally
npm install -g wrangler

# Login to Cloudflare
wrangler login

# Deploy to production
npm run deploy:cloudflare

# Deploy to preview
npm run deploy:preview
```

### Option 2: Git Integration

1. **Push to GitHub:**
   ```bash
   git init
   git add .
   git commit -m "Production-ready SwipeEdit"
   git remote add origin https://github.com/yourusername/swipeedit.git
   git push -u origin main
   ```

2. **Connect to Cloudflare Pages:**
   - Go to [Cloudflare Dashboard](https://dash.cloudflare.com/)
   - Navigate to **Workers & Pages** → **Create Application**
   - Select **Pages** → **Connect to Git**
   - Select your repository
   - Configure build settings:
     ```
     Build command: npm run build
     Build output directory: dist
     ```

3. **Environment Variables:**
   Add in Cloudflare Pages dashboard under **Settings** → **Environment variables**:
   - `VITE_API_URL`
   - `VITE_JWT_SECRET`
   - `VITE_SESSION_SECRET`
   - `VITE_SENTRY_DSN` (optional)

### Option 3: Manual Upload

```bash
# Build locally
npm run build

# Install Wrangler if not already installed
npm install -g wrangler

# Login
wrangler login

# Deploy dist folder
cd dist
wrangler pages publish . --project-name=swipeedit
```

---

## 🔒 Security Configuration

### Security Headers

The `_headers` file is automatically deployed and configures:
- X-Frame-Options: DENY
- X-Content-Type-Options: nosniff
- Content-Security-Policy
- Strict-Transport-Security
- Permissions-Policy

**Verify after deployment:**
```bash
curl -I https://your-app.pages.dev
```

### Custom Domain & SSL

1. **Add Custom Domain in Cloudflare:**
   - Pages → Your Project → Custom Domains
   - Add domain: `app.swipeedit.com`
   - SSL/TLS will be automatic via Cloudflare

2. **Update DNS:**
   ```
   Type: CNAME
   Name: app
   Target: swipeedit.pages.dev
   Proxy status: Proxied
   ```

---

## 📊 Monitoring Setup

### Sentry Integration

1. **Create Sentry Project:**
   - Go to [sentry.io](https://sentry.io/)
   - Create new React project
   - Copy DSN

2. **Add to Environment:**
   ```env
   VITE_SENTRY_DSN=https://your-key@sentry.io/your-project
   ```

3. **Verify in Cloudflare:**
   Check Sentry dashboard after deployment

### Performance Monitoring

Built-in Web Vitals tracking:
- LCP (Largest Contentful Paint)
- FID (First Input Delay)
- CLS (Cumulative Layout Shift)

View in Sentry Performance tab after deployment.

---

## 🔍 Testing Production Build

### Local Preview

```bash
# Build and preview
npm run build
npm run preview

# Open browser
open http://localhost:4173
```

### Lighthouse Audit

```bash
# Install Lighthouse CLI
npm install -g lighthouse

# Run audit
lighthouse http://localhost:4173 --view
```

**Target Scores:**
- Performance: 90+
- Accessibility: 95+
- Best Practices: 100
- SEO: 90+

---

## 📦 Bundle Size Optimization

### Analyze Bundle

```bash
npm run build:analyze
```

This generates `stats.html` showing bundle composition.

### Current Bundle Strategy

**Vendor Chunks:**
- `react-vendor.js` (~150KB) - React core
- `ui-vendor.js` (~100KB) - Radix UI components
- `utils-vendor.js` (~80KB) - State & utilities
- `fabric-vendor.js` (~200KB) - Canvas library
- `dropzone-vendor.js` (~40KB) - File uploads

**Total Initial Load:** ~300KB (gzipped)

### Optimization Tips

1. **Remove unused dependencies:**
   ```bash
   npx depcheck
   ```

2. **Optimize images:**
   - Use WebP format
   - Compress with [tinypng.com](https://tinypng.com/)
   - Add to `public/` folder

3. **Lazy load routes:**
   Already implemented in `App.lazy.tsx`

---

## 🚨 Troubleshooting

### Build Fails

```bash
# Clear cache and rebuild
npm run clean
rm -rf node_modules package-lock.json
npm install
npm run build
```

### TypeScript Errors

```bash
# Check for errors
npm run type-check

# Fix auto-fixable issues
npm run lint:fix
```

### Environment Variables Not Working

**Verify in Cloudflare:**
1. Pages → Settings → Environment Variables
2. Make sure variables start with `VITE_`
3. Redeploy after changing variables

**Local testing:**
```bash
# Check .env file exists
cat .env

# Verify variables load
node -e "console.log(process.env)"
```

### Sentry Not Reporting

1. **Check DSN format:**
   ```env
   VITE_SENTRY_DSN=https://[key]@[organization].ingest.sentry.io/[project]
   ```

2. **Verify in browser console:**
   ```javascript
   window.Sentry
   ```

3. **Test error:**
   Trigger error in app and check Sentry dashboard

---

## 🔄 CI/CD Pipeline

### GitHub Actions

Create `.github/workflows/deploy.yml`:

```yaml
name: Deploy to Cloudflare Pages

on:
  push:
    branches: [main]
  pull_request:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3

      - name: Setup Node.js
        uses: actions/setup-node@v3
        with:
          node-version: '18'
          cache: 'npm'

      - name: Install dependencies
        run: npm ci

      - name: Lint
        run: npm run lint

      - name: Type check
        run: npm run type-check

      - name: Build
        run: npm run build
        env:
          VITE_API_URL: ${{ secrets.VITE_API_URL }}
          VITE_JWT_SECRET: ${{ secrets.VITE_JWT_SECRET }}
          VITE_SESSION_SECRET: ${{ secrets.VITE_SESSION_SECRET }}
          VITE_SENTRY_DSN: ${{ secrets.VITE_SENTRY_DSN }}

      - name: Deploy to Cloudflare Pages
        uses: cloudflare/pages-action@v1
        with:
          apiToken: ${{ secrets.CLOUDFLARE_API_TOKEN }}
          accountId: ${{ secrets.CLOUDFLARE_ACCOUNT_ID }}
          projectName: swipeedit
          directory: dist
          gitHubToken: ${{ secrets.GITHUB_TOKEN }}
```

**Add GitHub Secrets:**
1. Go to repository → Settings → Secrets
2. Add secrets:
   - `CLOUDFLARE_API_TOKEN`
   - `CLOUDFLARE_ACCOUNT_ID`
   - `VITE_API_URL`
   - `VITE_JWT_SECRET`
   - `VITE_SESSION_SECRET`
   - `VITE_SENTRY_DSN`

---

## 📈 Post-Deployment

### Health Checks

```bash
# Check site is live
curl https://your-app.pages.dev

# Check API connectivity
curl https://your-app.pages.dev/api/health

# Check security headers
curl -I https://your-app.pages.dev
```

### Monitor Performance

1. **Cloudflare Analytics:**
   - Pages → Your Project → Analytics
   - View requests, bandwidth, errors

2. **Sentry:**
   - Monitor errors and performance
   - Set up alerts for critical errors

3. **Lighthouse:**
   - Run weekly audits
   - Track performance over time

### Backup & Rollback

**Rollback in Cloudflare:**
1. Pages → Your Project → Deployments
2. Find previous successful deployment
3. Click **Rollback to this deployment**

**Backup strategy:**
```bash
# Tag releases
git tag -a v1.0.0 -m "Production release 1.0.0"
git push origin v1.0.0

# Rollback to tag
git checkout v1.0.0
npm run deploy:cloudflare
```

---

## 📝 Maintenance

### Update Dependencies

```bash
# Check for updates
npx npm-check-updates

# Update all
npx npm-check-updates -u
npm install

# Test build
npm run build
```

### Security Audits

```bash
# Run npm audit
npm audit

# Fix vulnerabilities
npm audit fix

# Force fix (use with caution)
npm audit fix --force
```

---

## 🎉 Success!

Your SwipeEdit app is now production-ready and deployed to Cloudflare Pages!

**Next Steps:**
- ✅ Monitor Sentry for errors
- ✅ Check Cloudflare Analytics
- ✅ Run Lighthouse audits
- ✅ Setup custom domain
- ✅ Configure social media API keys

**Support:**
- [Cloudflare Pages Docs](https://developers.cloudflare.com/pages/)
- [Sentry Docs](https://docs.sentry.io/)
- [Vite Docs](https://vitejs.dev/)

---

**Version:** 1.0.0
**Last Updated:** 2025-09-30
**Maintained by:** SwipeEdit Team
