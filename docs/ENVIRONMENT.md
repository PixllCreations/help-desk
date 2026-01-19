# Environment Variables Guide

This document outlines the environment variables required for the Support Experience application.

## Required Variables

### Database (Neon Postgres)
```env
POSTGRES_URL="postgres://user:password@ep-xxx.region.aws.neon.tech/dbname"
```

### Authentication (Clerk)
```env
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY="pk_test_..."
CLERK_SECRET_KEY="sk_test_..."
```

### Application
```env
NEXT_PUBLIC_APP_URL="http://localhost:3000"
NODE_ENV="production"
```

### Email Service (Google)
```env
GOOGLE_SERVICE_ACCOUNT_EMAIL="your-service-account@project.iam.gserviceaccount.com"
GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"
```

## Development Variables

```env
NODE_ENV="development"
NEXT_TELEMETRY_DISABLED="1"
```

## Security Notes

1. Never commit `.env` files to version control
2. Use strong, unique passwords
3. Rotate secrets regularly
4. Use different values for development and production

## Environment File Structure

- `.env` - Default values
- `.env.local` - Local overrides (gitignored)
- `.env.development` - Development environment
- `.env.production` - Production environment
- `.env.test` - Testing environment

## Validation

The application validates required environment variables on startup. Missing variables will trigger a clear error message.

## Best Practices

1. **Naming**
   - Use UPPERCASE
   - Use underscores for spaces
   - Be descriptive

2. **Grouping**
   - Group related variables
   - Use comments for sections
   - Keep sensitive data together

3. **Documentation**
   - Document all variables
   - Include example values
   - Note required vs optional

## Troubleshooting

1. **Missing Variables**
   - Check `.env` file exists
   - Verify variable names
   - Check for typos

2. **Invalid Values**
   - Check format
   - Verify credentials
   - Test connections

3. **Common Issues**
   - Database connection
   - Authentication
   - Email service
   - File permissions 