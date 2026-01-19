# Health Check API

Endpoint for monitoring the application's health status.

---

### Perform Health Check

Checks the status of critical services, such as the database connection.

- **Method & URL**: `GET /api/health`
- **Authentication**: No

**Response Example (Success)**:
```json
// Status: 200 OK
{
  "database": "healthy",
  "timestamp": "2025-06-10T14:00:00Z",
  "version": "1.0.0",
  "environment": "development"
}
```

**Response Example (Error)**:
```json
// Status: 503 Service Unavailable
{
  "status": "unhealthy",
  "error": "Failed to connect to the database.",
  "timestamp": "2025-06-10T14:01:00Z"
}
```