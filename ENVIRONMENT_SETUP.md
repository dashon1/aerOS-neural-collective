# Environment Setup Guide

This guide explains how to configure environment variables for the ARA M5 Admin application.

## Security Improvements

Previously, Supabase credentials were hardcoded in the source code. This posed security risks:
- Credentials exposed in version control
- No flexibility for different environments
- Risk of credentials being leaked in client-side bundles

## Environment Variables

The application now uses environment variables for configuration. All environment variables are loaded from `.env` files.

### Required Variables

| Variable | Description | Example |
|----------|-------------|---------|
| `VITE_SUPABASE_URL` | Your Supabase project URL | `https://your-project.supabase.co` |
| `VITE_SUPABASE_ANON_KEY` | Your Supabase anonymous/public key | `eyJhbGciOiJIUzI1NiIs...` |

### Optional Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `APP_ENV` | Environment identifier | `development` |

## Local Development Setup

1. **Copy the example environment file:**
   ```bash
   cp .env.example .env
   ```

2. **Fill in your Supabase credentials:**
   - Get your project URL and anon key from your Supabase project settings
   - Update the values in `.env`

3. **Verify the setup:**
   ```bash
   npm run dev
   ```

## Production Deployment

For production deployments, you need to set environment variables in your hosting platform:

### Vercel

1. Go to your project settings in Vercel dashboard
2. Navigate to "Environment Variables"
3. Add the following variables:
   - `VITE_SUPABASE_URL`: Your production Supabase URL
   - `VITE_SUPABASE_ANON_KEY`: Your production Supabase anon key

### Netlify

1. Go to your site settings in Netlify dashboard
2. Navigate to "Environment variables"
3. Add the required variables as listed above

### Other Platforms

Most hosting platforms support environment variables. Common methods:
- Dashboard/UI configuration
- CLI commands
- Configuration files

## Security Best Practices

### Do's ✅
- Always use environment variables for sensitive data
- Use different credentials for development and production
- Keep `.env` files out of version control
- Use the `VITE_` prefix for client-side variables in Vite

### Don'ts ❌
- Never commit `.env` files to version control
- Don't hardcode credentials in source code
- Don't use production credentials in development
- Don't expose sensitive server-side variables to the client

## Troubleshooting

### Missing Environment Variables Error

If you see an error like "Missing Supabase environment variables":
1. Ensure `.env` file exists in the project root
2. Verify all required variables are set
3. Restart the development server

### Variables Not Loading

1. Check that variable names start with `VITE_` for client-side access
2. Restart the development server after adding new variables
3. Verify `.env` file is in the correct location (project root)

### Build Issues

1. Ensure all required environment variables are set in your build environment
2. Check that your hosting platform has the correct variables configured
3. Verify there are no typos in variable names

## Getting Supabase Credentials

1. Go to your [Supabase dashboard](https://supabase.com/dashboard)
2. Select your project
3. Go to Settings → API
4. Copy:
   - **URL**: This is your `VITE_SUPABASE_URL`
   - **anon public**: This is your `VITE_SUPABASE_ANON_KEY`

## File Structure

```
ara-m5-admin/
├── .env                 # Your local environment variables (not in git)
├── .env.example         # Template with required variables
├── .gitignore          # Ensures .env is not committed
├── vite.config.ts      # Vite configuration with env support
└── src/
    └── lib/
        └── supabase.ts # Supabase client using env variables
```

## Vite Environment Variable Notes

- Variables must be prefixed with `VITE_` to be accessible in client-side code
- Variables are embedded at build time, not runtime
- Only `VITE_` prefixed variables are exposed to avoid accidentally leaking secrets
- Use `import.meta.env.VARIABLE_NAME` to access variables in code

## Support

If you encounter issues with environment setup:
1. Check this documentation first
2. Verify your `.env` file format
3. Ensure all required variables are present
4. Restart your development server

For Supabase-specific issues, refer to the [Supabase documentation](https://supabase.com/docs).
