require('dotenv').config();
const mysql = require('mysql2/promise');

async function migratePhase5() {
  const pool = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    multipleStatements: true
  });

  try {
    console.log("Starting Phase 5 Migration (SLA Policies, Archiving, Backups)...");

    // 1. SLA Policies Table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS sla_policies (
        id VARCHAR(50) PRIMARY KEY,
        organizationId VARCHAR(50) DEFAULT 'ORG-DEFAULT',
        name VARCHAR(150) NOT NULL,
        priority VARCHAR(50) NOT NULL,
        firstResponseMins INT NOT NULL,
        resolutionMins INT NOT NULL,
        businessHoursOnly TINYINT(1) DEFAULT 1,
        escalationTiersJson TEXT,
        isDefault TINYINT(1) DEFAULT 1,
        createdTs BIGINT
      )
    `);

    // 2. Ticket Archives Table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS ticket_archives (
        id VARCHAR(50) PRIMARY KEY,
        originalTicketId VARCHAR(50) NOT NULL,
        organizationId VARCHAR(50) DEFAULT 'ORG-DEFAULT',
        subject VARCHAR(255),
        ticketDataJson TEXT NOT NULL,
        archivedReason VARCHAR(100) DEFAULT 'Retention Policy Auto-Archive',
        archivedTs BIGINT
      )
    `);

    // 3. System Backups Table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS system_backups (
        id VARCHAR(50) PRIMARY KEY,
        organizationId VARCHAR(50) DEFAULT 'ORG-DEFAULT',
        fileName VARCHAR(255) NOT NULL,
        fileSizeBytes INT NOT NULL,
        totalRecords INT NOT NULL,
        backupType VARCHAR(50) DEFAULT 'FULL_SNAPSHOT',
        status VARCHAR(50) DEFAULT 'Completed',
        createdTs BIGINT
      )
    `);

    // 4. Seed Standard SLA Policies
    const now = Date.now();
    await pool.query(`
      INSERT INTO sla_policies (id, organizationId, name, priority, firstResponseMins, resolutionMins, businessHoursOnly, escalationTiersJson, isDefault, createdTs)
      VALUES 
        ('SLA-CRIT', 'ORG-DEFAULT', 'Mission Critical SLA Tier 1', 'Critical', 15, 120, 0, '[{"tier": 1, "afterMins": 30, "target": "Team Lead"}, {"tier": 2, "afterMins": 60, "target": "Department Head"}]', 1, ?),
        ('SLA-HIGH', 'ORG-DEFAULT', 'High Priority SLA Tier 2', 'High', 60, 480, 1, '[{"tier": 1, "afterMins": 120, "target": "Support Manager"}]', 1, ?),
        ('SLA-NORM', 'ORG-DEFAULT', 'Normal Business Hours SLA', 'Medium', 240, 1440, 1, '[]', 1, ?),
        ('SLA-LOW', 'ORG-DEFAULT', 'Low Priority SLA Tier 4', 'Low', 480, 2880, 1, '[]', 1, ?)
      ON DUPLICATE KEY UPDATE name=VALUES(name)
    `, [now, now, now, now]);

    // 5. Seed Initial Backup record
    await pool.query(`
      INSERT INTO system_backups (id, organizationId, fileName, fileSizeBytes, totalRecords, backupType, status, createdTs)
      VALUES 
        ('BCK-101', 'ORG-DEFAULT', 'enterprise_ticketsystem_snapshot_2026.sql', 154820, 18, 'FULL_SNAPSHOT', 'Completed', ?)
      ON DUPLICATE KEY UPDATE fileName=VALUES(fileName)
    `, [now - 86400000]);

    console.log("Phase 5 Database migration completed successfully!");
  } catch (err) {
    console.error("Phase 5 migration error:", err);
  } finally {
    await pool.end();
  }
}

migratePhase5();
