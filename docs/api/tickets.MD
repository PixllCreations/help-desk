# Tickets API

Endpoints for managing support tickets.

---

### List Tickets

Fetches a list of tickets or ticket analytics.

- **Method & URL**: `GET /api/tickets`
- **Authentication**: Required (Staff/Admin)
- **Query Params**:
  - `userEmail` (string, optional): If provided, fetches tickets for a specific user. If omitted, returns ticket analytics data.

**Response Example (Success, with `userEmail`)**:
```json
// Status: 200 OK
[
  {
    "id": "ticket_abc123",
    "subject": "My printer is on fire",
    "description": "The printer in the main office has caught fire.",
    "status": "open",
    "priority": "critical",
    "category": "Hardware",
    "userEmail": "test@example.com",
    "userName": "Test User",
    "createdAt": "2025-06-09T12:34:56Z",
    "updatedAt": "2025-06-09T12:34:56Z"
  }
]
```

---

### Create a Ticket

Creates a new support ticket.

- **Method & URL**: `POST /api/tickets`
- **Authentication**: Required
- **Request Body**:
  ```typescript
  // CreateTicketSchema
  {
    "subject": string,
    "description": string,
    "priority": "low" | "medium" | "high" | "critical",
    "category": "Esports" | "TheNotWork" | "STEM" | "Discord" | "Registration" | "Report" | "Crisis Support" | "Other",
    "userEmail": string,
    "userName": string,
    "attachments"?: string[]
  }
  ```

**Request Example**:
```http
POST /api/tickets
Authorization: Bearer <token>
Content-Type: application/json

{
  "subject": "Cannot log in to portal",
  "description": "When I try to log in, I get an 'Invalid Credentials' error.",
  "priority": "high",
  "category": "Registration",
  "userEmail": "user@example.com",
  "userName": "Jane Doe"
}
```

**Response Example (Success)**:
```json
// Status: 201 Created
{
  "id": "ticket_def456",
  "subject": "Cannot log in to portal",
  "description": "When I try to log in, I get an 'Invalid Credentials' error.",
  "status": "open",
  "priority": "high",
  "category": "Registration",
  "userEmail": "user@example.com",
  "userName": "Jane Doe",
  "assignedTo": null,
  "createdAt": "2025-06-10T10:00:00Z",
  "updatedAt": "2025-06-10T10:00:00Z",
  "closedAt": null
}
```

---

### Get a Single Ticket

Retrieves a specific ticket by its ID.

- **Method & URL**: `GET /api/tickets/{id}`
- **Authentication**: Required
- **Path Params**:
  - `id` (string, required): The ticket's unique ID.

**Response Example (Success)**:
```json
// Status: 200 OK
{
  "id": "ticket_def456",
  "subject": "Cannot log in to portal",
  // ... all other ticket fields
}
```
**Response Example (Error, Not Found)**:
```json
// Status: 404 Not Found
{
  "error": "Ticket not found"
}
```

---

### Update a Ticket

Updates a ticket's status, priority, or assigned agent.

- **Method & URL**: `PATCH /api/tickets/{id}`
- **Authentication**: Required (Staff/Admin)
- **Path Params**:
  - `id` (string, required): The ticket's unique ID.
- **Request Body**:
  ```typescript
  // UpdateTicketSchema
  {
    "status"?: "open" | "in_progress" | "pending" | "resolved" | "closed" | "escalated",
    "priority"?: "low" | "medium" | "high" | "critical",
    "assignedTo"?: string // ID of the assigned staff member
  }
  ```

**Request Example**:
```http
PATCH /api/tickets/ticket_def456
Authorization: Bearer <token>
Content-Type: application/json

{
  "status": "in_progress",
  "assignedTo": "agent_xyz789"
}
```

**Response Example (Success)**:
```json
// Status: 200 OK
{
  "id": "ticket_def456",
  "status": "in_progress",
  "assignedTo": "agent_xyz789",
  // ... other fields
}
```