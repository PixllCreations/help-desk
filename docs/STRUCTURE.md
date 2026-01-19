# Project Structure

This document outlines the architecture and structure of the Support Experience project.

## Project Overview

The project follows a modern Next.js 15 application structure with a focus on maintainability and scalability.

## Directory Structure

```
support-experience/
├── src/
│   ├── entities/              # Business logic and entities
│   │   ├── entities/        # entities models
│   │   ├── repositories/    # Repository interfaces
│   │   └── use-cases/       # Business use cases
│   │
│   ├── application/         # Application business rules
│   │   ├── controllers/     # Request handlers
│   │   ├── dtos/            # Data transfer objects
│   │   ├── interfaces/      # Interface definitions
│   │   └── mappers/         # Data mappers
│   │
│   ├── infrastructure/      # External interfaces implementation
│   │   ├── database/        # Database implementation
│   │   │   ├── migrations/  # Drizzle migrations
│   │   │   ├── schema/      # Database schema
│   │   │   └── index.ts     # Database configuration
│   │   ├── services/        # External services
│   │   └── config/          # Configuration
│   │
│   ├── interface-adapters/  # Interface adapters
│   │   ├── components/      # React components
│   │   ├── hooks/           # Custom React hooks
│   │
│   └── shared/              # Shared utilities
│       ├── constants/       # Constants
│       └── utils/           # Utility functions
│
├── app/                     # Next.js app directory
│   ├── (auth)/              # Authentication routes
│   ├── (portal)/            # End-user portal
│   ├── (dashboard)/         # Staff dashboard
│   └── api/                 # API routes
│
├── public/                  # Static assets
├── styles/                  # Global styles
└── tests/                   # Test files
```

## Key Components

### entities Layer
- Contains business logic and entities
- Independent of external frameworks
- Defines core business rules

### Application Layer
- Orchestrates data flow
- Implements use cases
- Depends only on entities layer

### Infrastructure Layer
- Implements interfaces defined in application layer
- Database implementation using Drizzle ORM
- External service integrations

### Interface Adapters Layer
- Handles UI and external interfaces
- React components and hooks

### Shared Layer
- Common utilities and types
- Constants and helpers
- Shared across all layers

## Key Principles

1. **Dependency Rule**
   - Dependencies point inward
   - Outer layers depend on inner layers
   - Inner layers have no knowledge of outer layers

2. **Separation of Concerns**
   - Each layer has specific responsibilities
   - Clear boundaries between layers
   - Independent development possible

3. **SOLID Principles**
   - Single Responsibility
   - Open/Closed
   - Liskov Substitution
   - Interface Segregation
   - Dependency Inversion

## Implementation Details

### Database Layer
```typescript
// src/infrastructure/database/schema/tickets.ts
import { pgTable, text, timestamp, uuid } from 'drizzle-orm/pg-core';

export const tickets = pgTable('tickets', {
  id: uuid('id').primaryKey().defaultRandom(),
  title: text('title').notNull(),
  description: text('description').notNull(),
  status: text('status').notNull(),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
});
```

### Repository Pattern
```typescript
// src/entities/repositories/ticket.repository.ts
export interface TicketRepository {
  findById(id: string): Promise<Ticket | null>;
  create(ticket: Ticket): Promise<Ticket>;
  update(id: string, ticket: Partial<Ticket>): Promise<Ticket>;
}

// src/infrastructure/database/repositories/ticket.repository.ts
export class DrizzleTicketRepository implements TicketRepository {
  constructor(private db: NodePgDatabase) {}
  
  async findById(id: string): Promise<Ticket | null> {
    const result = await db.query.tickets.findFirst({
      where: eq(tickets.id, id)
    });
    return result ? mapToTicket(result) : null;
  }
  // ... other implementations
}
```

## Testing Strategy

1. **Unit Tests**
   - entities entities
   - Use cases
   - Utilities

2. **Integration Tests**
   - Repository implementations
   - Service integrations
   - API endpoints

3. **E2E Tests**
   - User flows
   - Critical paths
   - Cross-browser testing

## Best Practices

1. **Code Organization**
   - Follow CLEAN architecture principles
   - Keep related code together
   - Use consistent naming

2. **Type Safety**
   - Use TypeScript strictly
   - Define clear interfaces
   - Avoid any types

3. **Error Handling**
   - Use custom error types
   - Proper error boundaries
   - Meaningful error messages

4. **Documentation**
   - Document public APIs
   - Keep README updated
   - Use JSDoc comments 