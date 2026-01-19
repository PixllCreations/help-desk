"use client"

import { MarkdownRenderer } from "./markdown-renderer"

const demoContent = `# Nested Lists Demo

## Unordered Lists (Bullet Points)

**Email Client Configuration:**
- IMAP Settings
  - Server: mail.company.com
  - Port: 993
  - Security: SSL/TLS
  - Authentication:
    - Username: your-email@company.com
    - Password: your-password
    - Two-factor authentication supported
- SMTP Settings
  - Server: smtp.company.com
  - Port: 587
  - Security: STARTTLS
  - Authentication required
- POP3 Settings (Legacy)
  - Server: pop.company.com
  - Port: 995
  - Security: SSL

## Mixed Lists

**Troubleshooting Steps:**
1. Check network connectivity
   - Ping the mail server
   - Test DNS resolution
   - Verify firewall settings
2. Verify account credentials
   - Username format
   - Password accuracy
   - Two-factor authentication codes
3. Review client settings
   - Server addresses
   - Port numbers
   - Security protocols
     - SSL/TLS for IMAP
     - STARTTLS for SMTP
     - Certificate validation

## Ordered Lists (Numbered)

**Setup Process:**
1. Download email client
2. Launch application
3. Add new account
   a. Enter email address
   b. Enter password
   c. Configure advanced settings
      i. Incoming server settings
      ii. Outgoing server settings
      iii. Security options
4. Test configuration
5. Import existing emails (optional)

## Task Lists

**Pre-flight Checklist:**
- [x] Server settings configured
- [x] Authentication tested
- [ ] Email synchronization verified
- [ ] Calendar integration setup
  - [x] Exchange server connected
  - [ ] Shared calendars imported
  - [ ] Meeting invitations tested
- [ ] Contact synchronization
- [ ] Mobile device setup

## Complex Nested Structure

**IT Support Hierarchy:**
1. **Level 1 Support**
   - Basic troubleshooting
   - Password resets
   - Account lockouts
   - Common issues:
     - Email not syncing
     - Login problems
     - Basic connectivity
2. **Level 2 Support**
   - Advanced configuration
   - Server-side issues
   - Integration problems
   - Specialized areas:
     a. Exchange administration
     b. Active Directory issues
     c. Network connectivity
        - VPN configuration
        - Firewall rules
        - DNS resolution
3. **Level 3 Support**
   - Infrastructure issues
   - Vendor escalation
   - Critical system failures
`

export function MarkdownDemo() {
  return (
    <div className="max-w-4xl mx-auto p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold mb-2">Enhanced Nested Lists Demo</h1>
        <p className="text-gray-600 dark:text-gray-400">
          This demo showcases the improved nested list support with different bullet styles and numbering systems.
        </p>
      </div>

      <div className="border rounded-lg p-6 bg-white dark:bg-gray-900">
        <MarkdownRenderer content={demoContent} />
      </div>
    </div>
  )
}
