const mysql = require('mysql2/promise');
require('dotenv').config();

async function migrate() {
  const connection = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'ticketsystem'
  });

  console.log('Connected to MySQL for Phase 3 migrations...');

  // 1. Integrations Connectors Table (WhatsApp, Slack, SMTP, Discord, etc.)
  await connection.execute(`
    CREATE TABLE IF NOT EXISTS integrations_connectors (
      id VARCHAR(50) PRIMARY KEY,
      organizationId VARCHAR(50) DEFAULT 'ORG-DEFAULT',
      provider VARCHAR(50) NOT NULL,
      name VARCHAR(150) NOT NULL,
      configJson TEXT,
      eventsJson TEXT,
      isEnabled TINYINT(1) DEFAULT 1,
      lastSyncTs BIGINT,
      lastStatus VARCHAR(50) DEFAULT 'Ready',
      lastError TEXT,
      createdTs BIGINT
    )
  `);
  console.log('Created table integrations_connectors');

  // 2. Webhook & Integration Dispatch Logs Table
  await connection.execute(`
    CREATE TABLE IF NOT EXISTS webhook_logs (
      id VARCHAR(50) PRIMARY KEY,
      organizationId VARCHAR(50) DEFAULT 'ORG-DEFAULT',
      connectorId VARCHAR(50),
      provider VARCHAR(50) NOT NULL,
      event VARCHAR(100) NOT NULL,
      targetUrl TEXT,
      payloadJson TEXT,
      responseCode INT,
      responseBody TEXT,
      durationMs INT,
      status VARCHAR(30) DEFAULT 'Success',
      createdTs BIGINT
    )
  `);
  console.log('Created table webhook_logs');

  // 3. Seed default connectors if empty
  const [existing] = await connection.execute(`SELECT COUNT(*) as count FROM integrations_connectors`);
  if (existing[0].count === 0) {
    const now = Date.now();
    
    // Slack connector
    await connection.execute(`
      INSERT INTO integrations_connectors (id, organizationId, provider, name, configJson, eventsJson, isEnabled, lastStatus, createdTs)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `, [
      'CONN-SLACK',
      'ORG-DEFAULT',
      'slack',
      'Slack Support Alerts',
      JSON.stringify({ webhookUrl: process.env.SLACK_WEBHOOK_URL || '', channel: '#support-escalations', botName: 'HelpDesk Bot' }),
      JSON.stringify(['ticket.created', 'ticket.escalated', 'ticket.sla_breached']),
      1,
      'Active',
      now
    ]);

    // WhatsApp connector
    await connection.execute(`
      INSERT INTO integrations_connectors (id, organizationId, provider, name, configJson, eventsJson, isEnabled, lastStatus, createdTs)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `, [
      'CONN-WHATSAPP',
      'ORG-DEFAULT',
      'whatsapp',
      'WhatsApp Business Cloud API',
      JSON.stringify({ apiUrl: 'https://graph.facebook.com/v19.0', phoneNumberId: '109823485723', accessToken: 'EAAB...', notifyOnStatusChange: true, notifyOnAssignment: true }),
      JSON.stringify(['ticket.created', 'ticket.status_changed', 'ticket.closed']),
      1,
      'Active',
      now
    ]);

    // Custom SMTP connector
    await connection.execute(`
      INSERT INTO integrations_connectors (id, organizationId, provider, name, configJson, eventsJson, isEnabled, lastStatus, createdTs)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `, [
      'CONN-SMTP',
      'ORG-DEFAULT',
      'smtp',
      'Primary SMTP Email Gateway',
      JSON.stringify({ host: 'smtp.sendgrid.net', port: 587, secure: false, user: 'apikey', fromName: 'HelpDesk Pro Support', fromEmail: 'support@enterprisecorp.com' }),
      JSON.stringify(['ticket.created', 'ticket.reply_added', 'ticket.closed', 'csat.requested']),
      1,
      'Active',
      now
    ]);

    // Custom Outgoing Webhook
    await connection.execute(`
      INSERT INTO integrations_connectors (id, organizationId, provider, name, configJson, eventsJson, isEnabled, lastStatus, createdTs)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `, [
      'CONN-CUSTOM-WH',
      'ORG-DEFAULT',
      'webhook',
      'ERP & CRM Sync Webhook',
      JSON.stringify({ targetUrl: 'https://api.enterprisecorp.com/webhooks/tickets', secret: 'whsec_enterprise_2026_x99' }),
      JSON.stringify(['ticket.created', 'ticket.updated', 'ticket.closed']),
      1,
      'Active',
      now
    ]);

    // Seed sample webhook dispatch logs
    await connection.execute(`
      INSERT INTO webhook_logs (id, organizationId, connectorId, provider, event, targetUrl, payloadJson, responseCode, responseBody, durationMs, status, createdTs)
      VALUES 
      (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?),
      (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?),
      (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `, [
      'LOG-1', 'ORG-DEFAULT', 'CONN-SLACK', 'slack', 'ticket.created', 'https://hooks.slack.com/services/...', '{"ticketId":"TICK-1001","subject":"VPN Gateway Outage","priority":"Urgent"}', 200, 'ok', 142, 'Success', now - 3600000,
      'LOG-2', 'ORG-DEFAULT', 'CONN-WHATSAPP', 'whatsapp', 'ticket.status_changed', 'https://graph.facebook.com/v19.0/messages', '{"recipient":"+919876543210","template":"ticket_update_v1","ticketId":"TICK-1002"}', 200, '{"messaging_product":"whatsapp","messages":[{"id":"wamid.HBg..."}]}', 280, 'Success', now - 7200000,
      'LOG-3', 'ORG-DEFAULT', 'CONN-CUSTOM-WH', 'webhook', 'ticket.closed', 'https://api.enterprisecorp.com/webhooks/tickets', '{"ticketId":"TICK-1005","status":"Closed","resolutionTimeMin":45}', 200, '{"received":true}', 95, 'Success', now - 18000000
    ]);

    console.log('Seeded initial Phase 3 connectors and dispatch logs!');
  }

  await connection.end();
  console.log('Phase 3 Migration finished successfully!');
}

migrate().catch(err => {
  console.error('Migration failed:', err);
  process.exit(1);
});
