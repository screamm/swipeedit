#!/bin/bash
# SwipeEdit Production Installation Script
# Run this script to setup production environment

set -e  # Exit on error

echo "🚀 SwipeEdit Production Setup"
echo "================================"
echo ""

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo -e "${RED}❌ Node.js is not installed${NC}"
    echo "Please install Node.js 18+ from https://nodejs.org/"
    exit 1
fi

echo -e "${GREEN}✅ Node.js $(node --version) detected${NC}"

# Check if npm is installed
if ! command -v npm &> /dev/null; then
    echo -e "${RED}❌ npm is not installed${NC}"
    exit 1
fi

echo -e "${GREEN}✅ npm $(npm --version) detected${NC}"
echo ""

# Step 1: Install dependencies
echo "📦 Step 1/6: Installing dependencies..."
npm install crypto-js @sentry/react
npm install -D @types/crypto-js wrangler terser rollup-plugin-visualizer babel-plugin-transform-remove-console
echo -e "${GREEN}✅ Dependencies installed${NC}"
echo ""

# Step 2: Backup original files
echo "💾 Step 2/6: Backing up original files..."
if [ -f "src/main.tsx" ]; then
    cp src/main.tsx src/main.backup.tsx
    echo "  ✓ Backed up src/main.tsx"
fi

if [ -f "src/App.tsx" ]; then
    cp src/App.tsx src/App.backup.tsx
    echo "  ✓ Backed up src/App.tsx"
fi

if [ -f "vite.config.ts" ]; then
    cp vite.config.ts vite.config.backup.ts
    echo "  ✓ Backed up vite.config.ts"
fi

if [ -f "package.json" ]; then
    cp package.json package.backup.json
    echo "  ✓ Backed up package.json"
fi

echo -e "${GREEN}✅ Backups created${NC}"
echo ""

# Step 3: Update to production files
echo "🔄 Step 3/6: Updating to production files..."

if [ -f "src/main.production.tsx" ]; then
    cp src/main.production.tsx src/main.tsx
    echo "  ✓ Updated src/main.tsx"
fi

if [ -f "src/App.lazy.tsx" ]; then
    cp src/App.lazy.tsx src/App.tsx
    echo "  ✓ Updated src/App.tsx"
fi

if [ -f "vite.config.production.ts" ]; then
    cp vite.config.production.ts vite.config.ts
    echo "  ✓ Updated vite.config.ts"
fi

if [ -f "package.production.json" ]; then
    cp package.production.json package.json
    echo "  ✓ Updated package.json"
fi

echo -e "${GREEN}✅ Production files activated${NC}"
echo ""

# Step 4: Reinstall with new package.json
echo "🔄 Step 4/6: Reinstalling dependencies..."
npm install
echo -e "${GREEN}✅ Dependencies updated${NC}"
echo ""

# Step 5: Setup environment
echo "🔐 Step 5/6: Setting up environment..."

if [ ! -f ".env" ]; then
    if [ -f ".env.example" ]; then
        cp .env.example .env
        echo "  ✓ Created .env from template"

        echo ""
        echo -e "${YELLOW}⚠️  IMPORTANT: Generate secure secrets!${NC}"
        echo ""
        echo "Run these commands to generate secrets:"
        echo ""
        echo "JWT Secret:"
        echo "node -e \"console.log('VITE_JWT_SECRET=' + require('crypto').randomBytes(32).toString('hex'))\""
        echo ""
        echo "Session Secret:"
        echo "node -e \"console.log('VITE_SESSION_SECRET=' + require('crypto').randomBytes(32).toString('hex'))\""
        echo ""
        echo "Then update .env file with these values"
        echo ""
    else
        echo -e "${RED}❌ .env.example not found${NC}"
    fi
else
    echo "  ✓ .env already exists"
fi

echo -e "${GREEN}✅ Environment setup${NC}"
echo ""

# Step 6: Verify installation
echo "✅ Step 6/6: Verifying installation..."

# Check if critical files exist
CRITICAL_FILES=(
    "src/utils/env.ts"
    "src/utils/logger.ts"
    "src/lib/auth.ts"
    "_headers"
    "_redirects"
    "wrangler.toml"
)

ALL_GOOD=true
for file in "${CRITICAL_FILES[@]}"; do
    if [ -f "$file" ]; then
        echo "  ✓ $file"
    else
        echo -e "  ${RED}✗ $file missing${NC}"
        ALL_GOOD=false
    fi
done

echo ""

if [ "$ALL_GOOD" = true ]; then
    echo -e "${GREEN}✅ All critical files present${NC}"
else
    echo -e "${YELLOW}⚠️  Some files are missing, but you can continue${NC}"
fi

echo ""
echo "================================"
echo -e "${GREEN}🎉 Installation Complete!${NC}"
echo "================================"
echo ""
echo "📋 Next Steps:"
echo ""
echo "1. Generate and add secrets to .env:"
echo "   node -e \"console.log(require('crypto').randomBytes(32).toString('hex'))\""
echo ""
echo "2. Update .env with your API URL and secrets"
echo ""
echo "3. Test build locally:"
echo "   npm run build"
echo "   npm run preview"
echo ""
echo "4. Deploy to Cloudflare:"
echo "   npm install -g wrangler"
echo "   wrangler login"
echo "   npm run deploy:cloudflare"
echo ""
echo "📚 For detailed instructions, see:"
echo "   - DEPLOYMENT_GUIDE.md"
echo "   - PRODUCTION_SUMMARY.md"
echo ""
echo -e "${GREEN}Good luck with your deployment! 🚀${NC}"
