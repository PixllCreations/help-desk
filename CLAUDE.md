# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is a modern help desk application built with Next.js 15, TypeScript, and following Clean Architecture principles. The system manages tickets, users, teams, and knowledge base articles with comprehensive analytics and email integration.

## Key Commands

### Development
- `npm run dev` - Start development server
- `npm run build` - Build for production  
- `npm run lint` - Run ESLint (always run before commits)
- `npm run start` - Start production server

### Testing
- `npm test` - Run unit tests with Vitest
- `npm run test:watch` - Run tests in watch mode
- `npm run test:integration` - Run integration tests  
- `npm run test:security` - Run security tests
- `npm run test:all` - Run all test suites
- `npm run test:coverage` - Run tests with v8 coverage report

### Database Operations
- `npm run db:generate` - Generate migrations from schema changes
- `npm run db:push` - Push schema to database (development)
- `npm run db:migrate` - Run migrations (production)
- `npm run db:studio` - Open Drizzle Studio for database UI
- `npm run db:seed` - Seed database with full sample data
- `npm run db:minimal` - Seed with minimal development data (recommended)
- `npm run db:reset` - Clear and reseed database with minimal data
- `npm run db:clear` - Clear all data from database
- `npm run db:tickets` - Add sample tickets only
- `npm run db:kb` - Add knowledge base articles only
- `npm run db:status` - Show available database commands

## Architecture

This project follows **Clean Architecture** with strict layer separation enforced by ESLint boundaries plugin (currently disabled but rules are defined in .eslintrc.json).

### Layer Structure
```
src/
├── entities/              # Business entities and rules (innermost layer)
│   ├── models/           # Business models  
│   ├── schemas/          # Zod validation schemas
│   ├── enums/            # Business enums
│   └── utils/            # Entity utilities
├── application/          # Application business rules
│   ├── repositories/     # Repository interfaces
│   ├── services/         # Service interfaces  
│   ├── use-cases/        # Application use cases
│   └── errors/           # Application errors
├── infrastructure/       # External interfaces implementation
│   ├── database/         # Drizzle ORM implementation
│   ├── repositories/     # Repository implementations
│   └── services/         # Service implementations
└── interface-adapters/   # Interface adapters (outermost layer)
    ├── controllers/      # Request handlers
    ├── dtos/             # Data transfer objects
    ├── middleware/       # Next.js middleware
    └── validators/       # Input validation

app/                      # Next.js App Router
├── (staff)/dashboard/    # Staff dashboard routes
├── (user)/portal/        # User portal routes  
├── api/                  # API route handlers
└── components/           # React components

di/                       # Dependency Injection container
├── container.ts          # TSyringe container setup
├── modules/              # DI module configurations
└── types/                # Injection tokens
```

### Dependency Rules
- **Inward dependencies only**: Outer layers depend on inner layers, never the reverse
- **Interface segregation**: Use interfaces defined in application layer
- **Dependency injection**: All dependencies injected via TSyringe container

## Development Patterns

### Dependency Injection
This project uses TSyringe for dependency injection. All services, repositories, and use cases are registered in `di/container.ts` and resolved using injection tokens from `di/types/injection-tokens.ts`.

```typescript
// Register in di/modules/
container.register<ITicketRepository>(
  INJECTION_TOKENS.ITicketRepository,
  { useClass: DrizzleTicketRepository }
);

// Inject in constructors
constructor(
  @inject(INJECTION_TOKENS.ITicketRepository)
  private ticketRepo: ITicketRepository
) {}
```

### Database Layer
- **ORM**: Drizzle ORM with PostgreSQL
- **Schema**: Single schema file at `src/infrastructure/database/schema.ts`
- **Migrations**: Auto-generated in `src/infrastructure/database/migrations/`
- **Config**: Drizzle config in `drizzle.config.ts`

### API Routes
API routes are in `app/api/` and follow Next.js 15 App Router conventions. Controllers are injected from the DI container:

```typescript
// app/api/tickets/route.ts
import { container } from "@/di/container";
import { INJECTION_TOKENS } from "@/di/types/injection-tokens";

const ticketController = container.resolve<TicketController>(
  INJECTION_TOKENS.TicketController
);

export async function GET(request: Request) {
  return ticketController.getTickets(request);
}
```

### Component Structure
- UI components in `app/components/ui/` (shadcn/ui)
- Business components in `app/components/`
- Two main layouts: Staff dashboard and User portal
- Theme support via next-themes

### Testing Strategy
- **Framework**: Vitest (not Jest)
- **Unit tests**: Business logic and use cases
- **Integration tests**: API endpoints and database operations
- **Security tests**: Authentication and authorization
- Test files mirror source structure in `tests/`
- **Testing Libraries**: React Testing Library, Testing Library DOM

## Important Notes

### Environment Setup
- Uses `.env.local` for local development
- Requires `DATABASE_URL` for PostgreSQL connection (Neon serverless)
- Authentication via Clerk (requires Clerk environment variables)
- Node.js 18.17+ required

### Code Quality
- Always run `npm run lint` before committing
- TypeScript strict mode enabled
- ESLint with Next.js config
- Architecture boundaries enforced (when enabled)

### Database Seeding
The project includes comprehensive seeding scripts. Use `npm run db:minimal` for development or `npm run db:seed` for full sample data.

### Email Integration
Gmail service integration for processing ticket emails. Email parsing and ticket creation handled by dedicated use cases.

### Performance Monitoring
Built-in analytics and metrics collection with dedicated services for monitoring system health and performance.

### Key Technologies
- **UI Components**: shadcn/ui with Radix UI primitives
- **Styling**: Tailwind CSS with custom design system
- **State Management**: React Query (TanStack Query) for server state
- **Forms**: React Hook Form with Zod validation
- **Charts**: Recharts for analytics visualization
- **Email**: Gmail API integration via googleapis