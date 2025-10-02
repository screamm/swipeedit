# SwipeEdit

A modern, production-ready image editing and social media management application built with React, TypeScript, and Vite.

## Features

- **Image Editing**: Powerful canvas-based image editing with Fabric.js
- **Social Media Integration**: Multi-platform scheduling and publishing
- **Project Management**: Organize and manage your creative projects
- **Analytics Dashboard**: Track performance and engagement metrics
- **Secure Authentication**: JWT-based authentication with encrypted sessions
- **Production Ready**: Optimized build, monitoring, and security headers

## Tech Stack

- **Frontend**: React 18.2, TypeScript, Vite 5.0
- **UI Components**: Radix UI, Lucide Icons, Framer Motion
- **State Management**: Zustand
- **Canvas**: Fabric.js
- **Styling**: Tailwind CSS
- **Authentication**: JWT with PBKDF2 password hashing
- **Monitoring**: Sentry integration
- **Hosting**: Cloudflare Pages

## Quick Start

### Prerequisites

- Node.js 18+ and npm 9+

### Installation

```bash
# Clone repository
git clone https://github.com/screamm/swipeedit.git
cd swipeedit

# Install dependencies
npm install

# Copy environment template
cp .env.example .env

# Start development server
npm run dev
```

Visit `http://localhost:5173`

## Environment Variables

Create a `.env` file with the following variables:

```env
VITE_API_URL=https://api.swipeedit.com/v1
VITE_APP_VERSION=1.0.0
VITE_JWT_SECRET=your-jwt-secret-here
VITE_SESSION_SECRET=your-session-secret-here
VITE_ENABLE_ANALYTICS=true
VITE_ENABLE_MONITORING=true
VITE_SENTRY_DSN=your-sentry-dsn
```

Generate secrets:
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

## Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint
- `npm run lint:fix` - Fix ESLint errors
- `npm run type-check` - Run TypeScript type checking
- `npm run clean` - Clean build artifacts

## Production Deployment

### Cloudflare Pages (Recommended)

```bash
# Install Wrangler CLI
npm install -g wrangler

# Login to Cloudflare
wrangler login

# Deploy
npm run deploy:cloudflare
```

For detailed deployment instructions, see [DEPLOYMENT_GUIDE.md](./DEPLOYMENT_GUIDE.md)

## Project Structure

```
swipeedit/
├── src/
│   ├── components/       # React components
│   │   ├── analytics/   # Analytics dashboard
│   │   ├── auth/        # Authentication components
│   │   ├── common/      # Shared components
│   │   ├── editor/      # Image editor
│   │   ├── projects/    # Project management
│   │   ├── schedule/    # Social media scheduling
│   │   ├── ui/          # UI component library
│   │   └── views/       # Page views
│   ├── contexts/        # React contexts
│   ├── hooks/           # Custom React hooks
│   ├── lib/             # Core libraries
│   │   ├── auth.ts      # Authentication service
│   │   ├── monitoring.tsx # Sentry integration
│   │   └── errors.ts    # Error handling
│   ├── services/        # API services
│   ├── store/           # Zustand stores
│   ├── types/           # TypeScript types
│   ├── utils/           # Utility functions
│   │   ├── env.ts       # Environment config
│   │   ├── logger.ts    # Production logger
│   │   └── security.ts  # Security utilities
│   ├── App.tsx          # Main application
│   └── main.tsx         # Application entry point
├── public/              # Static assets
├── _headers             # Cloudflare security headers
├── _redirects           # SPA routing config
├── wrangler.toml        # Cloudflare Pages config
└── vite.config.ts       # Vite configuration
```

## Security Features

- **Password Hashing**: PBKDF2 with 10,000 iterations
- **CSRF Protection**: Token-based CSRF validation
- **Rate Limiting**: 5 login attempts per 15 minutes
- **XSS Prevention**: Input sanitization and validation
- **Security Headers**: CSP, HSTS, X-Frame-Options
- **Encrypted Sessions**: AES-256 encrypted session storage
- **Token Refresh**: Automatic JWT token refresh mechanism

## Performance Optimizations

- **Code Splitting**: React.lazy() route-based splitting
- **Manual Chunking**: Optimized vendor bundle splitting (~300KB initial load)
- **Lazy Loading**: All routes and views lazy loaded
- **Tree Shaking**: Unused code elimination
- **Minification**: Terser minification with console.log removal
- **CSS Optimization**: Code splitting and minification

## Monitoring & Analytics

- **Error Tracking**: Sentry integration for error monitoring
- **Performance Monitoring**: Web Vitals (LCP, FID, CLS)
- **Session Replay**: Sentry replay for debugging
- **Custom Logger**: Production-ready logging system
- **API Tracking**: Automatic API call monitoring

## Documentation

- [Production Summary](./PRODUCTION_SUMMARY.md) - Overview and quick start
- [Deployment Guide](./DEPLOYMENT_GUIDE.md) - Complete deployment instructions
- [Production Readiness Report](./PRODUCTION_READINESS_REPORT.md) - Security audit

## Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is proprietary and confidential.

## Support

For issues and questions, please open an issue on GitHub.

---

**Version**: 1.0.0
**Status**: Production Ready ✅
**Last Updated**: 2025-10-03
