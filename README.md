# ARA M5 Admin Dashboard

A React TypeScript admin dashboard application built with Vite and Supabase.

## Features

- 🔐 Secure authentication with Supabase
- 📊 Admin dashboard interface
- 🎨 Modern UI with Tailwind CSS
- ⚡ Fast development with Vite
- 🔒 Environment-based configuration

## Quick Start

1. **Clone and install dependencies:**
   ```bash
   npm install
   ```

2. **Set up environment variables:**
   ```bash
   cp .env.example .env
   ```
   Then edit `.env` with your Supabase credentials.

3. **Start development server:**
   ```bash
   npm run dev
   ```

## Environment Setup

**🚨 Important:** This application requires environment variables to be configured before it will work.

See [ENVIRONMENT_SETUP.md](./ENVIRONMENT_SETUP.md) for detailed setup instructions.

### Quick Setup
1. Copy `.env.example` to `.env`
2. Get your Supabase credentials from your project dashboard
3. Update the variables in `.env`
4. Restart the development server

## Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

## Project Structure

```
src/
├── components/     # Reusable UI components
├── contexts/       # React contexts
├── hooks/         # Custom React hooks
├── lib/           # Utilities and configurations
│   └── supabase.ts # Supabase client setup
└── ...
```

## Security

- ✅ Environment variables for sensitive data
- ✅ Secure authentication with Supabase
- ✅ No hardcoded credentials in source code

## Deployment

For deployment instructions and environment variable setup for production, see [ENVIRONMENT_SETUP.md](./ENVIRONMENT_SETUP.md).

## Technology Stack

- **Frontend:** React 18 + TypeScript
- **Build Tool:** Vite
- **Styling:** Tailwind CSS
- **Backend:** Supabase
- **Auth:** Supabase Auth

## Contributing

1. Ensure environment variables are properly configured
2. Follow the existing code style
3. Test your changes locally before submitting
