require('dotenv').config();
const mysql = require('mysql2/promise');

async function migrate() {
  const pool = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    multipleStatements: true
  });

  try {
    console.log("Starting Enterprise DB Migration...");

    // 1. Create tables if not exist
    const fs = require('fs');
    const path = require('path');
    const schema = fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8');
    
    // Split and execute statements
    const statements = schema.split(';').map(s => s.trim()).filter(s => s.length > 0);
    for (const stmt of statements) {
      try {
        await pool.query(stmt);
      } catch (err) {
        console.warn(`Notice running statement: ${err.message}`);
      }
    }

    // 2. Safely add columns if tables already existed
    const safeAddColumn = async (table, colDef) => {
      try {
        await pool.query(`ALTER TABLE ${table} ADD COLUMN ${colDef}`);
        console.log(`Added column ${colDef.split(' ')[0]} to ${table}`);
      } catch (e) {
        // Ignored if column exists
      }
    };

    await safeAddColumn('users', 'organizationId VARCHAR(50) DEFAULT "ORG-DEFAULT"');
    await safeAddColumn('users', 'phone VARCHAR(50)');
    await safeAddColumn('users', 'jobTitle VARCHAR(100)');
    await safeAddColumn('users', 'departmentId VARCHAR(50)');
    await safeAddColumn('users', 'status VARCHAR(30) DEFAULT "Active"');

    await safeAddColumn('tickets', 'organizationId VARCHAR(50) DEFAULT "ORG-DEFAULT"');
    await safeAddColumn('tickets', 'type VARCHAR(50) DEFAULT "Incident"');
    await safeAddColumn('tickets', 'tags VARCHAR(255)');
    await safeAddColumn('tickets', 'channel VARCHAR(50) DEFAULT "Portal"');
    await safeAddColumn('tickets', 'slaFirstResponseTs BIGINT');
    await safeAddColumn('tickets', 'slaResolutionTs BIGINT');
    await safeAddColumn('tickets', 'slaStatus VARCHAR(50) DEFAULT "Within SLA"');
    await safeAddColumn('tickets', 'customFieldsJson TEXT');

    await safeAddColumn('comments', 'mentionsJson TEXT');

    // 3. Seed Default Organization & Roles
    const now = Date.now();
    await pool.query(`
      INSERT INTO organizations (id, name, domain, plan, status, createdTs)
      VALUES ('ORG-DEFAULT', 'Enterprise Corp HQ', 'enterprisecorp.com', 'Enterprise Pro', 'Active', ?)
      ON DUPLICATE KEY UPDATE name=VALUES(name)
    `, [now]);

    await pool.query(`
      INSERT INTO roles_permissions (roleId, roleName, description, permissionsJson)
      VALUES 
        ('super_admin', 'Super Admin', 'Full system access across all organizations', '{"all": true}'),
        ('org_admin', 'Organization Admin', 'Full control within the organization', '{"manage_users": true, "manage_settings": true, "manage_tickets": true, "view_reports": true, "manage_kb": true, "manage_rules": true}'),
        ('support_manager', 'Support Manager', 'Oversees tickets, SLAs, and agent assignments', '{"manage_tickets": true, "view_reports": true, "assign_tickets": true, "manage_kb": true}'),
        ('agent', 'Support Agent', 'Can view, reply, and resolve assigned tickets', '{"view_assigned": true, "reply_tickets": true, "use_saved_replies": true}'),
        ('customer', 'Customer', 'Can create tickets and view own ticket progress', '{"create_ticket": true, "view_own": true}')
      ON DUPLICATE KEY UPDATE roleName=VALUES(roleName)
    `);

    // 4. Seed Default Departments
    await pool.query(`
      INSERT INTO departments (id, organizationId, name, description, slaFirstResponseHrs, slaResolutionHrs)
      VALUES 
        ('IT', 'ORG-DEFAULT', 'IT Infrastructure & Support', 'Hardware, software, VPN and network support', 2, 24),
        ('HR', 'ORG-DEFAULT', 'Human Resources', 'Payroll, benefits, and workplace inquiries', 4, 48),
        ('OPS', 'ORG-DEFAULT', 'Operations & Logistics', 'Procurement, facilities, and inventory', 6, 72),
        ('BILLING', 'ORG-DEFAULT', 'Billing & Accounts', 'Invoices, payments, and subscription plans', 2, 12)
      ON DUPLICATE KEY UPDATE name=VALUES(name)
    `);

    // 5. Seed Default Saved Replies & KB Articles
    await pool.query(`
      INSERT INTO saved_replies (id, organizationId, title, body, category, isActive, createdTs)
      VALUES 
        ('SR-1', 'ORG-DEFAULT', 'Quick Acknowledgement', 'Hello {{user.name}},\n\nThank you for reaching out. We have received your request regarding {{ticket.subject}} and our team is actively investigating.', 'General', 1, ?),
        ('SR-2', 'ORG-DEFAULT', 'Resolution & Follow-up', 'Hi {{user.name}},\n\nWe are pleased to inform you that your issue has been resolved. Please let us know if you need further assistance.', 'Resolution', 1, ?),
        ('SR-3', 'ORG-DEFAULT', 'Request More Details', 'Hello {{user.name}},\n\nTo help us diagnose this faster, could you please provide screenshots or error logs?', 'Diagnostics', 1, ?)
      ON DUPLICATE KEY UPDATE title=VALUES(title)
    `, [now, now, now]);

    await pool.query(`
      INSERT INTO kb_articles (id, organizationId, title, content, category, authorName, status, views, helpfulCount, notHelpfulCount, createdTs, updatedTs)
      VALUES 
        ('KB-101', 'ORG-DEFAULT', 'Enterprise Single Sign-On (SSO) Setup Guide', 'Learn how to configure Azure AD, Okta, and Google Workspace SSO with SAML 2.0.', 'Security', 'System Admin', 'Published', 342, 45, 1, ?, ?),
        ('KB-102', 'ORG-DEFAULT', 'VPN & Remote Access Troubleshooting', 'Step-by-step instructions to connect to the corporate WireGuard & OpenVPN tunnels.', 'IT Support', 'IT Team', 'Published', 890, 112, 4, ?, ?),
        ('KB-103', 'ORG-DEFAULT', 'Standard SLA Matrix and Escalation Tiers', 'Understanding Priority levels: Critical (15m response), High (1h response), Normal (4h response).', 'Policies', 'Support Manager', 'Published', 215, 30, 0, ?, ?)
      ON DUPLICATE KEY UPDATE title=VALUES(title)
    `, [now, now, now, now, now, now]);

    console.log("Enterprise database migration completed successfully!");
  } catch (error) {
    console.error("Migration failed:", error);
  } finally {
    await pool.end();
  }
}

migrate();
