# Articles API

Endpoints for accessing knowledge base articles.

---

### Get a Single Article

Retrieves a specific knowledge base article by its ID. This is a public endpoint and does not require authentication.

- **Method & URL**: `GET /api/articles/{id}`
- **Authentication**: No
- **Path Params**:
  - `id` (string, required): The article's unique ID.

**Response Example (Success)**:
```json
// Status: 200 OK
{
  "id": "article_123",
  "title": "How to Reset Your Password",
  "content": "To reset your password, please follow these steps...",
  "category": "Account Management",
  "tags": ["password", "reset", "account"],
  "createdAt": "2025-01-15T10:30:00Z",
  "updatedAt": "2025-01-16T11:00:00Z"
}
```

**Response Example (Error, Not Found)**:
```json
// Status: 404 Not Found
{
  "error": "Article not found",
  "message": "The requested article could not be found",
  "status": 404
}
```