require('dotenv').config();
const mysql = require('mysql2/promise');
const { v4: uuidv4 } = require('uuid');

async function migratePhase4() {
  const pool = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    multipleStatements: true
  });

  try {
    console.log("Starting Phase 4 Migration (Custom Fields, API Keys, Webhooks)...");

    // 1. Custom Field Definitions
    await pool.query(`
      CREATE TABLE IF NOT EXISTS custom_field_definitions (
        id VARCHAR(50) PRIMARY KEY,
        organizationId VARCHAR(50) DEFAULT 'ORG-DEFAULT',
        name VARCHAR(100) NOT NULL,
        label VARCHAR(150) NOT NULL,
        fieldType VARCHAR(50) DEFAULT 'text',
        optionsJson TEXT,
        isRequired TINYINT(1) DEFAULT 0,
        category VARCHAR(100) DEFAULT 'General',
        createdTs BIGINT
      )
    `);

    // 2. API Keys for Integrations
    await pool.query(`
      CREATE TABLE IF NOT EXISTS api_keys (
        id VARCHAR(50) PRIMARY KEY,
        organizationId VARCHAR(50) DEFAULT 'ORG-DEFAULT',
        keyName VARCHAR(100) NOT NULL,
        apiKey VARCHAR(120) UNIQUE NOT NULL,
        permissionsJson TEXT,
        lastUsedTs BIGINT,
        createdTs BIGINT
      )
    `);

    // 3. Webhook Subscriptions
    await pool.query(`
      CREATE TABLE IF NOT EXISTS webhooks (
        id VARCHAR(50) PRIMARY KEY,
        organizationId VARCHAR(50) DEFAULT 'ORG-DEFAULT',
        eventName VARCHAR(100) NOT NULL,
        targetUrl VARCHAR(255) NOT NULL,
        secret VARCHAR(100),
        isActive TINYINT(1) DEFAULT 1,
        createdTs BIGINT
      )
    `);

    // 4. Seed initial Custom Fields
    const now = Date.now();
    await pool.query(`
      INSERT INTO custom_field_definitions (id, organizationId, name, label, fieldType, optionsJson, isRequired, category, createdTs)
      VALUES 
        ('CF-1', 'ORG-DEFAULT', 'asset_tag', 'Asset / Serial Tag', 'text', '[]', 0, 'IT', ?),
        ('CF-2', 'ORG-DEFAULT', 'impact_level', 'Business Impact', 'select', '["Department-wide", "Single User", "Mission Critical"]', 1, 'General', ?),
        ('CF-3', 'ORG-DEFAULT', 'cost_center', 'Cost Center Code', 'text', '[]', 0, 'Billing', ?)
      ON DUPLICATE KEY UPDATE label=VALUES(label)
    `, [now, now, now]);

    // 5. Seed initial API Key
    const sampleApiKey = 'ent_' + uuidv4().replace(/-/g, '');
    await pool.query(`
      INSERT INTO api_keys (id, organizationId, keyName, apiKey, permissionsJson, createdTs)
      VALUES 
        ('KEY-1', 'ORG-DEFAULT', 'Production Jira Sync Key', ?, '{"read":true,"write":true}', ?)
      ON DUPLICATE KEY UPDATE keyName=VALUES(keyName)
    `, [sampleApiKey, now]);

    // 6. Seed initial Webhook
    await pool.query(`
      INSERT INTO webhooks (id, organizationId, eventName, targetUrl, secret, isActive, createdTs)
      VALUES 
        ('WH-1', 'ORG-DEFAULT', 'ticket.created', 'https://hooks.enterprisecorp.com/ticket-events', 'whsec_enterprise_2026', 1, ?)
      ON DUPLICATE KEY UPDATE targetUrl=VALUES(targetUrl)
    `, [now]);

    console.log("Phase 4 Database tables created and seeded successfully!");
  } catch (err) {
    console.error("Phase 4 migration error:", err);
  } finally {
    await pool.end();
  }
}

migratePhase4();
