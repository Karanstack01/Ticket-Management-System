# 🛡️ HelpDesk Pro — Multi-Tenant Organization & Granular Access Control System Guide

## 📌 Overview & Architecture
HelpDesk Pro is built with a **Multi-Tenant SaaS Architecture** combined with **User-Wise Granular Role-Based Access Control (RBAC)**. 

Instead of forcing static, rigid roles, the system gives Organization Admins full control to toggle **individual feature permissions ON or OFF** for every team member (Admin, Manager, Support Agent, Customer).

---

## 🏢 1. Multi-Tenant Organization Setup Workflow

```mermaid
graph TD
    A[Super Admin Console] -->|Create Company & Grant Access| B[Organization / Tenant Created]
    B -->|Assign First User| C[Organization Admin ID]
    C -->|Setup Workspace| D[Create Departments & SLAs]
    C -->|Invite Team Members| E[Support Agents / Managers / Users]
    C -->|Configure Access| F[Granular Permissions Matrix]
    F -->|Live Synchronization| G[User My Profile & UI Security]
```

### Step-by-Step Tenant Flow:
1. **Super Admin Allocation:** Super Admin registers a new Company/Organization domain (e.g. `Company A`).
2. **Organization Admin ID:** The primary email registered becomes the **Organization Admin**.
3. **Department & Routing Setup:** Org Admin defines operational departments (IT Support, Billing, Technical, Operations) with custom SLA hours.
4. **Member Onboarding:** Org Admin invites Support Agents and Managers via email invitations or direct additions.
5. **Granular Access Assignment:** Org Admin assigns customized feature capabilities to each staff member individually.

---

## 🔐 2. Granular Permissions & Access Control Matrix

The system categorizes all platform features into **4 Core Permission Domains**:

| Domain | Permission Key | Action / Capability Description |
| :--- | :--- | :--- |
| 🎫 **Tickets & Operations** | `ticket.create` | Submit and open new customer support tickets |
| | `ticket.read` | View and read tickets within authorized departments |
| | `canDeleteTicket` | Permanently delete tickets from the database |
| | `canMerge` | Merge duplicate tickets into a consolidated thread |
| | `canBulkAction` | Perform batch operations (Bulk Assign, Bulk Status Change) |
| 📊 **Analytics & Reporting** | `analytics.read` | View real-time SLA metrics, charts, and resolution trends |
| | `analytics.advanced` | Access ML forecasting, anomaly detection, and heatmaps |
| | `report.generate` | Build and export ad-hoc PDF/Excel executive reports |
| | `canViewReports` | Access the central executive reports archive |
| ⚙️ **Administration & System** | `canManageUsers` | Create, invite, edit, and deactivate team accounts |
| | `canManageSettings` | Modify general company branding, email, and preferences |
| | `settings.manage` | Configure advanced backend integration settings |
| | `user.read` | Search and view full team and staff directories |
| | `department.manage` | Create departments, routing aliases, and SLA targets |
| | `rule.manage` | Create automated ticket triggers and escalation rules |
| | `audit.read` | Inspect system-wide audit logs and security events |
| 📁 **Templates & Content** | `savedreply.manage` | Create, edit, and categorize canned replies |
| | `template.manage` | Build structured custom ticket submission forms |

---

## 🎛️ 3. How to Manage User Permissions (Admin Guide)

1. Open **Admin → Users & Roles** (Team Management) in the sidebar.
2. Locate the team member or agent card.
3. Click the green **`🔐 Access`** button.
4. Toggle individual permissions **ON** or **OFF** as needed:
   - Use **`Grant All`** for instant full administrative privileges.
   - Use **`Role Defaults`** to reset to standard role presets.
   - Use **`Revoke All`** to disable all optional permissions.
5. Click **Save Permissions**.
6. The user's profile and UI capabilities update immediately.

---

## 👤 4. My Profile Live Status Integration

When any user visits **Account → My Profile**:
- **Hero Card:** Displays their name, online session badge, verified role pill, and company details.
- **Metric Counters:** Shows total active granted permissions (e.g. `18 Active Privileges`).
- **Permissions Grid:** Displays categorized badges with clear status:
  - `✓ Active` (Green badge) — Feature is enabled.
  - `Disabled` (Muted badge) — Feature is turned off by Administrator.

---

## 🗄️ 5. Database Schema Details

### Users Table (`users`)
```sql
CREATE TABLE IF NOT EXISTS users (
    id VARCHAR(50) PRIMARY KEY,
    organizationId VARCHAR(50) DEFAULT 'ORG-DEFAULT',
    name VARCHAR(100),
    email VARCHAR(100) UNIQUE,
    role VARCHAR(50) DEFAULT 'user',
    phone VARCHAR(50),
    jobTitle VARCHAR(100),
    departmentId VARCHAR(50),
    status VARCHAR(30) DEFAULT 'Active',
    avatar TEXT,
    permissionsJson TEXT, -- Stores user-specific custom permissions JSON
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### Backend Endpoints:
- `POST /api/saveUserPermissions` — Saves `{ userId, permissions: { ... } }` directly into MySQL.
- `POST /api/listUsers` — Returns enriched user list with parsed custom permissions.
- `POST /api/getBootstrap` — Initializes the active session with the user's custom permissions.

---

## 🖨️ How to Export / Convert to PDF:
1. **In VS Code / IDE:** Right-click this `.md` file and select **"Markdown: Open Preview"**, then press `Ctrl + P` and choose **"Save as PDF"**.
2. **In Browser:** Open this file or print directly from the browser using `Ctrl + P` → **Destination: Save as PDF**.
