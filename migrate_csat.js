const mysql = require('mysql2/promise');
require('dotenv').config();

async function migrateCsat() {
  const pool = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    multipleStatements: true
  });

  console.log("Checking and upgrading csat_ratings table...");

  const alterStatements = [
    "ALTER TABLE csat_ratings ADD COLUMN nps INT DEFAULT 10",
    "ALTER TABLE csat_ratings ADD COLUMN supportPersonName VARCHAR(100)",
    "ALTER TABLE csat_ratings ADD COLUMN supportPersonId VARCHAR(50)",
    "ALTER TABLE csat_ratings ADD COLUMN department VARCHAR(100)",
    "ALTER TABLE csat_ratings ADD COLUMN token VARCHAR(100)"
  ];

  for (const stmt of alterStatements) {
    try {
      await pool.query(stmt);
      console.log("Executed:", stmt);
    } catch (e) {
      if (!e.message.includes('Duplicate column name')) {
        console.log("Notice on alter:", e.message);
      }
    }
  }

  // Check if we need to seed initial CSAT feedback
  const [existing] = await pool.query('SELECT COUNT(*) as c FROM csat_ratings');
  if (existing[0].c === 0) {
    console.log("Seeding realistic CSAT feedback for resolved tickets...");
    const [tickets] = await pool.query("SELECT id, ticketNo, subject, department, supportPersonName, customerEmail FROM tickets LIMIT 20");
    
    const sampleComments = [
      { rating: 5, nps: 10, comment: 'Super quick response! Problem was solved in under 30 minutes.' },
      { rating: 5, nps: 10, comment: 'Very professional and knowledgeable support engineer. Highly recommended!' },
      { rating: 5, nps: 9, comment: 'Resolved within minutes, great work!' },
      { rating: 4, nps: 8, comment: 'Good support, issue got fixed properly.' },
      { rating: 5, nps: 10, comment: 'Excellent turnaround time and polite communication.' },
      { rating: 4, nps: 8, comment: 'Everything working fine now, thank you team.' },
      { rating: 5, nps: 10, comment: 'Rohit handled our critical delegation issue swiftly.' },
      { rating: 3, nps: 7, comment: 'Issue resolved but initial response took a bit longer than expected.' },
      { rating: 5, nps: 10, comment: 'Best support team experience!' },
      { rating: 4, nps: 8, comment: 'Satisfied with the resolution provided.' },
      { rating: 5, nps: 10, comment: 'Great job done on our FMS sheet configuration.' },
      { rating: 2, nps: 4, comment: 'Needed repeated follow up before ticket was assigned.' }
    ];

    const now = Date.now();
    for (let i = 0; i < tickets.length && i < sampleComments.length; i++) {
      const t = tickets[i];
      const sample = sampleComments[i];
      const id = 'CSAT-' + (1000 + i);
      const createdTs = now - (i * 3600 * 1000 * 6); // past few days

      await pool.query(
        `INSERT INTO csat_ratings (id, ticketId, organizationId, rating, nps, feedback, requesterEmail, supportPersonName, department, createdTs)
         VALUES (?, ?, 'ORG-DEFAULT', ?, ?, ?, ?, ?, ?, ?)`,
        [
          id,
          t.id,
          sample.rating,
          sample.nps,
          sample.comment,
          t.customerEmail || 'client@company.com',
          t.supportPersonName || 'Rohit Sharma',
          t.department || 'Technical Support',
          createdTs
        ]
      );
    }
    console.log(`Seeded ${Math.min(tickets.length, sampleComments.length)} initial feedback records.`);
  }

  console.log("Migration complete!");
  process.exit(0);
}

migrateCsat().catch(err => {
  console.error(err);
  process.exit(1);
});
