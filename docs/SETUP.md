# Local Development Setup

This guide will help you set up the Support Experience project for local development.

## Prerequisites

- Node.js 22+ (LTS version recommended)
- Git
- Neon account for PostgreSQL database

## Installation Steps

### 1. Clone the Repository

```bash
git clone https://github.com/Stiegler-EdTech/Support-Experience.git
cd support-experience
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Environment Setup

1. Copy the environment template:
```bash
cp .env.example .env.local
```

2. Configure your environment variables (see [ENVIRONMENT.md](./ENVIRONMENT.md) for details)

### 4. Database Setup

#### Neon PostgreSQL

1. Create a Neon account at [neon.tech](https://neon.tech)
2. Create a new project
3. Copy the connection string to your `.env.local`:
   - `DATABASE_URL`

### 5. Database Migration

```bash
# Generate Drizzle migrations
npm run db:generate

# Push database schema
npm run db:push
```

### 6. Start Development Server

```bash
npm run dev
```

Visit [http://localhost:3000](http://localhost:3000) to see the application.

## Development Tools

### Testing

```bash
# Run Vitest tests
npm test

# Run tests with UI
npm run test:ui

# Run Playwright E2E tests
npm run test:e2e
```

### Linting and Formatting

```bash
# Check for issues
npm run lint
```

## Troubleshooting

### Common Issues

1. **Database Connection Issues**
   - Verify your Neon database credentials
   - Ensure your IP is whitelisted
   - Check connection strings format

2. **Build Errors**
   - Clear Next.js cache: `rm -rf .next`
   - Reinstall dependencies: `npm install`

3. **TypeScript Errors**
   - Run type check: `npm run type-check`
   - Clear TypeScript cache: `rm -rf node_modules/.cache/typescript`

### Getting Help

- Check the [GitHub Issues](https://github.com/Stiegler-EdTech/Support-Experience/issues)
- Contact the development team

## Next Steps

- Read the [Project Structure](./STRUCTURE.md) guide
- Review [Contributing Guidelines](./CONTRIBUTING.md)
- Set up your development environment 