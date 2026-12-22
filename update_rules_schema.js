require('dotenv').config();
const mysql = require('mysql2/promise');

async function updateRulesTable() {
  const pool = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    multipleStatements: true
  });

  try {
    try {
      await pool.query(`ALTER TABLE automation_rules MODIFY COLUMN eventType VARCHAR(100) DEFAULT 'SCHEDULED'`);
    } catch (e) {}

    const now = Date.now();
    await pool.query(`
      INSERT INTO automation_rules (id, organizationId, name, eventType, matchCondition, conditionValue, thresholdHours, action, actionValue, notifyRole, lastRunAt, isActive, createdTs)
      VALUES 
        ('RUL-1', 'ORG-DEFAULT', 'Auto-close resolved tickets after 5 days', 'SCHEDULED', 'status', 'Resolved', 120, 'auto_close', 'Closed', 'agent', 'Just now', 1, ?),
        ('RUL-2', 'ORG-DEFAULT', 'Escalate Critical tickets unassigned > 1h', 'SCHEDULED', 'priority', 'Critical', 1, 'escalate', 'Critical', 'admin', 'Just now', 1, ?),
        ('RUL-3', 'ORG-DEFAULT', 'Auto-assign IT tickets to agent', 'TRIGGER', 'department', 'IT', 1, 'assign_user', 'agent-1', 'agent', 'Never', 1, ?)
      ON DUPLICATE KEY UPDATE name=VALUES(name)
    `, [now, now, now]);

    console.log("Automation rules seeded cleanly!");
  } catch (err) {
    console.error("Rules seed error:", err.message);
  } finally {
    await pool.end();
  }
}

updateRulesTable();
