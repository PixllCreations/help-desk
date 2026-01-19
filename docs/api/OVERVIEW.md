# API Overview

This document provides a high-level overview of the Support Experience REST API, covering authentication, conventions, and general usage guidelines.

## Authentication

The Support Experience API uses **Clerk** for authentication. All requests to protected endpoints must include a JSON Web Token (JWT) in the `Authorization` header.

**Example Header:**
```bash
Authorization: Bearer <your_clerk_jwt>
```

You can obtain a JWT from the Clerk Frontend API or Backend API after a user successfully authenticates. Most endpoints are protected; each endpoint's documentation specifies if authentication is required.

## API Conventions

### Versioning

The API is not currently versioned. We strive for backward compatibility.

### Content Type

The API exclusively uses `application/json` for both request bodies and responses.

### Status Codes

- `200 OK`: Request was successful.
- `201 Created`: Resource was successfully created.
- `204 No Content`: Request was successful, but no content to return.
- `400 Bad Request`: Malformed request (invalid JSON, validation error).
- `401 Unauthorized`: Authentication failed.
- `403 Forbidden`: Authenticated user lacks permissions.
- `404 Not Found`: Resource not found.
- `500 Internal Server Error`: Unexpected server error.

### Pagination

Endpoints returning lists use cursor-based pagination.

- `limit`: Max items to return (default: 25).
- `cursor`: The ID of the last item from the previous page.

A successful paginated response includes a `nextCursor` field.

```json
{
  "data": [
    { "id": "ticket_abc123", "subject": "..." }
  ],
  "nextCursor": "ticket_abc123"
}
```

## Error Handling

Error responses include a descriptive message.

```json
{
  "error": "A descriptive error message."
}
```

Validation errors may include a `details` field.
```json
{
  "error": "Validation failed",
  "details": [
    {
      "code": "invalid_type",
      "expected": "string",
      "received": "undefined",
      "path": ["subject"],
      "message": "Required"
    }
  ]
}
```