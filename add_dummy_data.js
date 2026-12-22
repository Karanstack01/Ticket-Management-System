require('dotenv').config();
const mysql = require('mysql2/promise');

async function insertDummyData() {
  const pool = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
  });

  try {
    const now = Date.now();

    // Insert dummy user
    await pool.execute(
      `INSERT INTO users (id, name, email, role) VALUES (?, ?, ?, ?) ON DUPLICATE KEY UPDATE name=VALUES(name)`,
      ['user-1', 'Alice Dummy', 'alice@dummy.test', 'user']
    );

    await pool.execute(
      `INSERT INTO users (id, name, email, role) VALUES (?, ?, ?, ?) ON DUPLICATE KEY UPDATE name=VALUES(name)`,
      ['agent-1', 'Bob Agent', 'bob@dummy.test', 'agent']
    );

    await pool.execute(
      `INSERT INTO users (id, name, email, role) VALUES (?, ?, ?, ?) ON DUPLICATE KEY UPDATE name=VALUES(name)`,
      ['test-admin', 'Test Admin', 'admin@local.test', 'admin']
    );

    // Insert dummy tickets
    await pool.execute(
      `INSERT INTO tickets (id, subject, description, requesterId, requesterName, assigneeId, assigneeName, department, priority, status, createdTs, updatedTs) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?) ON DUPLICATE KEY UPDATE subject=VALUES(subject)`,
      ['TKT-1001', 'Test Dummy Ticket 1', 'This is a test ticket description.', 'user-1', 'Alice Dummy', 'agent-1', 'Bob Agent', 'IT', 'High', 'Open', now - 86400000, now - 86400000]
    );

    await pool.execute(
      `INSERT INTO tickets (id, subject, description, requesterId, requesterName, assigneeId, assigneeName, department, priority, status, createdTs, updatedTs) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?) ON DUPLICATE KEY UPDATE subject=VALUES(subject)`,
      ['TKT-1002', 'Login Issue', 'I cannot login to my account.', 'user-1', 'Alice Dummy', 'test-admin', 'Test Admin', 'IT', 'Critical', 'Open', now - 3600000, now - 3600000]
    );

    await pool.execute(
      `INSERT INTO tickets (id, subject, description, requesterId, requesterName, assigneeId, assigneeName, department, priority, status, createdTs, updatedTs) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?) ON DUPLICATE KEY UPDATE subject=VALUES(subject)`,
      ['TKT-1003', 'Request for new laptop', 'My old laptop is broken.', 'user-1', 'Alice Dummy', 'test-admin', 'Test Admin', 'IT', 'Medium', 'Pending', now - 7200000, now]
    );

    await pool.execute(
      `INSERT INTO tickets (id, subject, description, requesterId, requesterName, assigneeId, assigneeName, department, priority, status, createdTs, updatedTs) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?) ON DUPLICATE KEY UPDATE subject=VALUES(subject)`,
      ['TKT-1004', 'Question about leave policy', 'How many days of leave do I have left?', 'user-1', 'Alice Dummy', 'agent-1', 'Bob Agent', 'HR', 'Low', 'Resolved', now - 172800000, now - 86400000]
    );

    // Insert a dummy comment
    await pool.execute(
      `INSERT INTO comments (id, ticketId, authorId, authorName, body, type, createdTs) VALUES (?, ?, ?, ?, ?, ?, ?) ON DUPLICATE KEY UPDATE body=VALUES(body)`,
      ['COM-2001', 'TKT-1002', 'user-1', 'Alice Dummy', 'Any update on this?', 'public', now]
    );

    console.log("Dummy data inserted successfully!");
  } catch (err) {
    console.error("Error inserting dummy data:", err);
  } finally {
    await pool.end();
  }
}

insertDummyData();
