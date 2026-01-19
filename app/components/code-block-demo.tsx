"use client"

import { MarkdownRenderer } from "./markdown-renderer"

const codeBlockDemo = `# Code Block Demo

## Inline Code

Here's some \`inline code\` in a sentence. You can use \`console.log()\` or \`npm install\` as examples.

## JavaScript Code Block

\`\`\`javascript
function calculateTotal(items) {
  return items.reduce((sum, item) => {
    return sum + (item.price * item.quantity);
  }, 0);
}

// Example usage
const cartItems = [
  { name: "Laptop", price: 999.99, quantity: 1 },
  { name: "Mouse", price: 29.99, quantity: 2 }
];

const total = calculateTotal(cartItems);
console.log(\`Total: $\${total.toFixed(2)}\`);
\`\`\`

## Python Code Block

\`\`\`python
def fibonacci(n):
    """Generate Fibonacci sequence up to n terms."""
    if n <= 0:
        return []
    elif n == 1:
        return [0]
    elif n == 2:
        return [0, 1]
    
    sequence = [0, 1]
    for i in range(2, n):
        sequence.append(sequence[i-1] + sequence[i-2])
    
    return sequence

# Example usage
fib_numbers = fibonacci(10)
print(f"First 10 Fibonacci numbers: {fib_numbers}")
\`\`\`

## SQL Code Block

\`\`\`sql
-- Create users table
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    name VARCHAR(100) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Insert sample data
INSERT INTO users (email, name) VALUES 
    ('john@example.com', 'John Doe'),
    ('jane@example.com', 'Jane Smith'),
    ('bob@example.com', 'Bob Johnson');

-- Query with JOIN
SELECT 
    u.name,
    u.email,
    COUNT(t.id) as ticket_count
FROM users u
LEFT JOIN tickets t ON u.id = t.user_id
WHERE u.created_at >= '2024-01-01'
GROUP BY u.id, u.name, u.email
ORDER BY ticket_count DESC;
\`\`\`

## Bash/Shell Commands

\`\`\`bash
# Install dependencies
npm install react-markdown remark-gfm rehype-highlight

# Start development server
npm run dev

# Build for production
npm run build

# Check logs
tail -f /var/log/application.log | grep ERROR
\`\`\`

## JSON Configuration

\`\`\`json
{
  "name": "helpdesk-dashboard",
  "version": "1.0.0",
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start"
  },
  "dependencies": {
    "react": "^18.2.0",
    "next": "^14.0.0",
    "react-markdown": "^9.0.1"
  },
  "devDependencies": {
    "@types/react": "^18.2.25",
    "typescript": "^5.2.2"
  }
}
\`\`\`

## Mixed Content with Code

**Email Server Configuration:**

1. **SMTP Settings**
   \`\`\`
   Host: smtp.company.com
   Port: 587
   Security: STARTTLS
   \`\`\`

2. **IMAP Settings**
   \`\`\`
   Host: imap.company.com
   Port: 993
   Security: SSL/TLS
   \`\`\`

3. **Test Connection**
   \`\`\`bash
   telnet smtp.company.com 587
   # Should return: 220 smtp.company.com ESMTP
   \`\`\`

## Code with Explanations

To troubleshoot email connectivity:

\`\`\`bash
# Test DNS resolution
nslookup mail.company.com

# Test port connectivity
telnet mail.company.com 993

# Check SSL certificate
openssl s_client -connect mail.company.com:993
\`\`\`

The above commands will help you:
- Verify DNS is resolving correctly
- Check if the mail server port is accessible
- Validate SSL certificate information
`

export function CodeBlockDemo() {
  return (
    <div className="max-w-4xl mx-auto p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold mb-2">Code Block Demo</h1>
        <p className="text-gray-600 dark:text-gray-400">
          This demo showcases syntax highlighting and code block functionality.
        </p>
      </div>

      <div className="border rounded-lg p-6 bg-white dark:bg-gray-900">
        <MarkdownRenderer content={codeBlockDemo} />
      </div>
    </div>
  )
}
