# Users & Authentication API

Endpoints for user authentication and session management are handled automatically by the **Clerk Next.js SDK**. You will not find explicit route handlers for these in the `app/api/auth` directory.

Refer to the official [Clerk Documentation](https://clerk.com/docs) for a full overview of the frontend and backend APIs available for user management.

## Key Clerk Endpoints

Clerk's middleware exposes several conventional routes for authentication:

- `/sign-in`: The user interface for signing in.
- `/sign-up`: The user interface for creating a new account.
- `/user`: The user profile page where users can manage their account.

These are UI routes, not data-only API routes. To interact with user data programmatically, use Clerk's frontend or backend SDKs.

## Checking Login Status

To check if a user is authenticated on the backend, you can use the `auth()` helper from `@clerk/nextjs/server` within your API routes.

For frontend components, you can use hooks like `useUser()` from `@clerk/nextjs`.

There is no dedicated `GET /api/users/me` or `/api/auth/status` endpoint in this project, as this functionality is intended to be handled by the Clerk SDKs.