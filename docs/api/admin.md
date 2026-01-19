# Admin API

This document outlines endpoints and functionalities that are restricted to users with `admin` or `staff` roles. Access is typically controlled within the endpoint's handler by checking the authenticated user's role via the Clerk session.

---

### Get Ticket Analytics

Fetches aggregate ticket statistics, team performance metrics, and category distributions.

- **Method & URL**: `GET /api/tickets`
- **Authentication**: Required (Staff/Admin role)
- **Description**: This endpoint provides high-level analytics for the support system. It is triggered by calling the main `GET /api/tickets` endpoint *without* the `userEmail` query parameter.

**Response Example (Success)**:
```json
// Status: 200 OK
{
  "ticketStats": {
    "open": 50,
    "in_progress": 25,
    "resolved": 150,
    "new_today": 12
  },
  "teamPerformance": [
    { "agentId": "agent_xyz789", "resolved": 45, "avgResolutionTime": "4.5h" },
    { "agentId": "agent_abc123", "resolved": 30, "avgResolutionTime": "6.2h" }
  ],
  "categories": {
    "Hardware": 30,
    "Registration": 80,
    "Other": 60
  }
}
```