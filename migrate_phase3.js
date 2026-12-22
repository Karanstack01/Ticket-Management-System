require('dotenv').config();
const mysql = require('mysql2/promise');

async function migratePhase3() {
  const pool = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    multipleStatements: true
  });

  try {
    console.log("Starting Phase 3 Migration (Time Tracking, Notifications, Ticket Links)...");

    // 1. Time Tracking / Billable Hours
    await pool.query(`
      CREATE TABLE IF NOT EXISTS ticket_time_logs (
        id VARCHAR(50) PRIMARY KEY,
        ticketId VARCHAR(50) NOT NULL,
        userId VARCHAR(50),
        userName VARCHAR(100),
        durationMinutes INT NOT NULL,
        hourlyRate DECIMAL(10,2) DEFAULT 500.00,
        isBillable TINYINT(1) DEFAULT 1,
        note TEXT,
        createdTs BIGINT,
        FOREIGN KEY (ticketId) REFERENCES tickets(id) ON DELETE CASCADE
      )
    `);

    // 2. Ticket Linking
    await pool.query(`
      CREATE TABLE IF NOT EXISTS ticket_links (
        id VARCHAR(50) PRIMARY KEY,
        sourceTicketId VARCHAR(50) NOT NULL,
        targetTicketId VARCHAR(50) NOT NULL,
        relationType VARCHAR(50) DEFAULT 'relates_to',
        createdTs BIGINT,
        FOREIGN KEY (sourceTicketId) REFERENCES tickets(id) ON DELETE CASCADE
      )
    `);

    // 3. In-App Notifications
    await pool.query(`
      CREATE TABLE IF NOT EXISTS notifications (
        id VARCHAR(50) PRIMARY KEY,
        userId VARCHAR(50) DEFAULT 'test-admin',
        title VARCHAR(255) NOT NULL,
        body TEXT,
        type VARCHAR(50) DEFAULT 'info',
        link VARCHAR(255),
        isRead TINYINT(1) DEFAULT 0,
        createdTs BIGINT
      )
    `);

    // 4. Seed initial notifications
    const now = Date.now();
    await pool.query(`
      INSERT INTO notifications (id, userId, title, body, type, link, isRead, createdTs)
      VALUES 
        ('NOTIF-1', 'test-admin', 'New Ticket Assigned: TKT-1002', 'You have been assigned to Login Issue (Critical priority)', 'alert', '#tickets', 0, ?),
        ('NOTIF-2', 'test-admin', 'SLA Approaching: TKT-1001', 'Ticket TKT-1001 resolution target is in 2 hours', 'warn', '#tickets', 0, ?),
        ('NOTIF-3', 'test-admin', 'CSAT Received: 5 Stars ★★★★★', 'Alice Dummy rated TKT-1004: "Super quick response!"', 'info', '#csat', 1, ?)
      ON DUPLICATE KEY UPDATE title=VALUES(title)
    `, [now - 3600000, now - 7200000, now - 86400000]);

    // 5. Seed initial time log
    await pool.query(`
      INSERT INTO ticket_time_logs (id, ticketId, userId, userName, durationMinutes, hourlyRate, isBillable, note, createdTs)
      VALUES 
        ('LOG-1', 'TKT-1002', 'test-admin', 'Test Admin', 45, 750.00, 1, 'Investigated root cause in authentication service', ?)
      ON DUPLICATE KEY UPDATE note=VALUES(note)
    `, [now - 1800000]);

    console.log("Phase 3 Database tables created and seeded successfully!");
  } catch (err) {
    console.error("Phase 3 migration failed:", err);
  } finally {
    await pool.end();
  }
}

migratePhase3();
