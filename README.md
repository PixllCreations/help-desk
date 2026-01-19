# Support Experience

A modern help desk application built with Next.js 15, designed to streamline customer support operations.

## Features

- **Modern Authentication**: Secure user authentication and authorization
- **Ticket Management**: Efficient ticket creation, tracking, and resolution
- **User Management**: Comprehensive user and role management
- **Dashboard**: Real-time analytics and insights
- **Email Notifications**: Automated email notifications for ticket updates
- **API Integration**: RESTful API for third-party integrations

## Tech Stack

- **Framework**: Next.js 15 with App Router
- **Language**: TypeScript
- **Database**: PostgreSQL with Drizzle ORM
- **Styling**: Tailwind CSS + shadcn/ui components
- **Authentication**: Clerk
- **Testing**: Vitest for unit/integration/security testing

## Project Structure

```
├── app/                    # Next.js app directory
│   ├── (auth)/            # Authentication routes
│   ├── (end-user)/        # End user portal
│   ├── (staff)/           # Staff dashboard
│   └── api/               # API routes
├── drizzle/               # Database schema and migrations
├── lib/                   # Shared utilities
├── public/                # Static assets
├── src/                   # Source code
├── styles/                # Global styles
└── tests/                 # Test files
```

## Getting Started

### Prerequisites

- Node.js 18.17 or later
- npm or yarn

### Installation

1. Clone the repository:
```bash
git clone https://github.com/Stiegler-EdTech/Support-Experience.git
cd support-experience
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
```bash
cp .env.example .env.local
```

4. Start the development server:
```bash
npm run dev
```

Visit `http://localhost:3000` to see the application.

## Documentation

- [Setup Guide](docs/SETUP.md)
- [Environment Variables](docs/ENVIRONMENT.md)
- [Project Structure](docs/STRUCTURE.md)
- [Contributing Guide](docs/CONTRIBUTING.md)
- [Security Policy](docs/SECURITY.md)
- [Changelog](CHANGELOG.md)

## Development

### Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run ESLint

### Testing

- `npm test` - Run Vitest tests
- `npm run test:ui` - Run tests with Vitest UI


### Code Style

We use ESLint and Prettier for code formatting. Run `npm run lint` to check your code style.

## Contributing

Please read our [Contributing Guide](docs/CONTRIBUTING.md) for details on our code of conduct and the process for submitting pull requests.

## Security

Please read our [Security Policy](docs/SECURITY.md) for details on reporting security vulnerabilities.

## Support

For support, please open an issue in the GitHub repository.

## Acknowledgments

- Next.js team for the amazing framework
- Clerk for authentication
- Radix UI and Shadcn for UI components
- All contributors who have helped shape this project
