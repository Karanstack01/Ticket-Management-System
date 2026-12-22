const mysql = require('mysql2/promise');
require('dotenv').config();

async function migrate() {
  const connection = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'ticketsystem'
  });

  console.log('Connected to MySQL. Updating tickets table schema...');

  // Add columns to tickets table if they do not exist
  const columnsToAdd = [
    { name: 'ticketNo', type: 'INT' },
    { name: 'customerEmail', type: 'VARCHAR(150)' },
    { name: 'customerPhone', type: 'VARCHAR(50)' },
    { name: 'companyName', type: 'VARCHAR(150)' },
    { name: 'sheetType', type: 'VARCHAR(100)' },
    { name: 'tatHours', type: 'DECIMAL(8, 2)' },
    { name: 'resolvedTs', type: 'BIGINT' },
    { name: 'screenshotUrl', type: 'TEXT' },
    { name: 'supportPersonId', type: 'VARCHAR(50)' },
    { name: 'supportPersonName', type: 'VARCHAR(100)' }
  ];

  for (const col of columnsToAdd) {
    try {
      await connection.execute(`ALTER TABLE tickets ADD COLUMN ${col.name} ${col.type}`);
      console.log(`Added column ${col.name}`);
    } catch (e) {
      // Column might already exist
    }
  }

  // Seed sample tickets from user screenshots
  const now = Date.now();
  const dayMs = 86400000;
  const hrMs = 3600000;

  const sampleTickets = [
    // --- UNRESOLVED TICKETS (Image 2) ---
    {
      id: 'TICK-20594',
      ticketNo: 20594,
      subject: 'My company HOD wants to configure multi-level authorization',
      description: 'Need approval workflow added to FMS flow with notification to dept heads.',
      requesterName: 'Sahil Pagariya',
      customerEmail: 'sahil@kwalityspices.com',
      customerPhone: '8310744115',
      companyName: 'Pagariya Food Products Priva...',
      status: 'Trouble Ticket',
      priority: 'P1 - Very Urgent',
      department: 'Technical Support',
      sheetType: 'FMS',
      supportPersonName: 'Rohit Sharma',
      screenshotUrl: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=800',
      createdTs: now - (2 * hrMs),
      resolvedTs: null,
      tatHours: null
    },
    {
      id: 'TICK-20593',
      ticketNo: 20593,
      subject: '1. finlin is not working. 2. goal calculation error',
      description: 'Finlin formula sync failure on dashboard tab 2.',
      requesterName: 'Anil Keskar',
      customerEmail: 'anilkeskar1987@gmail.com',
      customerPhone: '7709641657',
      companyName: 'Vighnaharta Super Speciality',
      status: 'Trouble Ticket',
      priority: 'High',
      department: 'Operations',
      sheetType: 'FMS',
      supportPersonName: 'Priya Patel',
      screenshotUrl: null,
      createdTs: now - (3.5 * hrMs),
      resolvedTs: null,
      tatHours: null
    },
    {
      id: 'TICK-20592',
      ticketNo: 20592,
      subject: 'HRMS - Attendance Issue: Multi punch-in overlap',
      description: 'Biometric punch sync shows duplicate check-ins for Shift B employees.',
      requesterName: 'Abhinav Yadav',
      customerEmail: 'info@labindia.co.in',
      customerPhone: '73883409808',
      companyName: 'Labindia Healthcare Pvt Ltd',
      status: 'Assigned',
      priority: 'P1 - Very Urgent',
      department: 'HR & Payroll',
      sheetType: 'HRMS',
      supportPersonName: 'Anand Shukla',
      screenshotUrl: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=800',
      createdTs: now - (4 * hrMs),
      resolvedTs: null,
      tatHours: null
    },
    {
      id: 'TICK-20591',
      ticketNo: 20591,
      subject: 'FMS Regarding material requisition automated approval',
      description: 'Material gate pass generation is failing when order exceeds limit.',
      requesterName: 'Meenakshi',
      customerEmail: 'support@technovation.co.in',
      customerPhone: '9217356257',
      companyName: 'Technovation International M...',
      status: 'Assigned',
      priority: 'Medium',
      department: 'Operations',
      sheetType: 'FMS',
      supportPersonName: 'Rohit Sharma',
      screenshotUrl: null,
      createdTs: now - (5 * hrMs),
      resolvedTs: null,
      tatHours: null
    },
    {
      id: 'TICK-20590',
      ticketNo: 20590,
      subject: 'Business Compass - Daily Review automation trigger missing',
      description: 'Trigger missed daily 9 AM execution for team leaders.',
      requesterName: 'Abhinav Yadav',
      customerEmail: 'info@labindia.co.in',
      customerPhone: '73883409808',
      companyName: 'Labindia Healthcare Pvt Ltd',
      status: 'Assigned',
      priority: 'P2 - Urgent',
      department: 'Executive Support',
      sheetType: 'Business Compass',
      supportPersonName: 'Priya Patel',
      screenshotUrl: null,
      createdTs: now - (6 * hrMs),
      resolvedTs: null,
      tatHours: null
    },
    {
      id: 'TICK-20588',
      ticketNo: 20588,
      subject: 'TASK DELEGATION ISU DATA BACKUP FAILED',
      description: 'Automatic daily snapshot script returned timeout error 504.',
      requesterName: 'Aakash',
      customerEmail: 'dme@suntechinfra.com',
      customerPhone: '8512071520',
      companyName: 'Suntech Infra Solutions',
      status: 'Trouble Ticket',
      priority: 'P1 - Very Urgent',
      department: 'Database',
      sheetType: 'Delegation',
      supportPersonName: 'Anand Shukla',
      screenshotUrl: null,
      createdTs: now - (7.5 * hrMs),
      resolvedTs: null,
      tatHours: null
    },
    {
      id: 'TICK-20586',
      ticketNo: 20586,
      subject: 'Delegation mobile app is not syncing offline entries',
      description: 'iOS app 2.4 build does not sync queued task submissions.',
      requesterName: 'Gulzar',
      customerEmail: 'data@mgtinternational.com',
      customerPhone: '9582080847',
      companyName: 'ATT Global',
      status: 'Assigned',
      priority: 'High',
      department: 'Mobile App',
      sheetType: 'Delegation Advanced',
      supportPersonName: 'Rohit Sharma',
      screenshotUrl: null,
      createdTs: now - (8 * hrMs),
      resolvedTs: null,
      tatHours: null
    },

    // --- RESOLVED TICKETS (Image 1) ---
    {
      id: 'TICK-20571',
      ticketNo: 20571,
      subject: 'Google Workspace Single Sign-On and 2FA Configuration',
      description: 'Setup SAML 2.0 SSO and enforced security keys across team.',
      requesterName: 'Chirag Jain',
      customerEmail: 'mdo@pifindia.com',
      customerPhone: '6283064165',
      companyName: 'Precision Industrial Fasteners',
      status: 'Resolved',
      priority: 'P1 - Very Urgent',
      department: 'Cloud Services',
      sheetType: 'Google Workspace',
      supportPersonName: 'Rohit Sharma',
      screenshotUrl: null,
      createdTs: now - (2 * dayMs + 6 * hrMs),
      resolvedTs: now - (2 * dayMs),
      tatHours: 5.91
    },
    {
      id: 'TICK-20570',
      ticketNo: 20570,
      subject: 'Delegation Dashboard matrix and KPI calculation error',
      description: 'Recalibrated KPI weighting script and verified manager scorecards.',
      requesterName: 'Bhargavy',
      customerEmail: 'digital@sharpwire.biz',
      customerPhone: '8106107178',
      companyName: 'Sharpwire Industries',
      status: 'Resolved',
      priority: 'High',
      department: 'Operations',
      sheetType: 'Delegation',
      supportPersonName: 'Priya Patel',
      screenshotUrl: null,
      createdTs: now - (3 * dayMs + 6.2 * hrMs),
      resolvedTs: now - (3 * dayMs),
      tatHours: 6.15
    },
    {
      id: 'TICK-20563',
      ticketNo: 20563,
      subject: 'HRMS Leave policy accrual rules update for 2026',
      description: 'Added earned leave rollover rules and automated balance deduction.',
      requesterName: 'ram saran dass & co',
      customerEmail: 'marketing@rsdpapers.com',
      customerPhone: '8076785783',
      companyName: 'ram saran dass & co',
      status: 'Resolved',
      priority: 'P1 - Very Urgent',
      department: 'HR & Payroll',
      sheetType: 'HRMS',
      supportPersonName: 'Anand Shukla',
      screenshotUrl: null,
      createdTs: now - (4 * dayMs + 3.3 * hrMs),
      resolvedTs: now - (4 * dayMs),
      tatHours: 3.28
    },
    {
      id: 'TICK-20559',
      ticketNo: 20559,
      subject: 'MBAI 36 Automation Pipeline Setup and Validation',
      description: 'Integrated trigger scripts and webhook payloads for MBAI 36 batch.',
      requesterName: 'Amit Bhagat',
      customerEmail: 'dmeamit@invconsult.in',
      customerPhone: '9682527404',
      companyName: 'Jk Bb Business Solutions / Inv',
      status: 'Resolved',
      priority: 'P1 - Very Urgent',
      department: 'Automation Engineering',
      sheetType: 'MBAI 36',
      supportPersonName: 'Rohit Sharma',
      screenshotUrl: null,
      createdTs: now - (5 * dayMs + 8.5 * hrMs),
      resolvedTs: now - (5 * dayMs),
      tatHours: 8.49
    },
    {
      id: 'TICK-20554',
      ticketNo: 20554,
      subject: 'Pharmaceutical Batch Tracking & Temperature Logging Error',
      description: 'Fixed sensor ingest payload parser for warehouse refrigeration logs.',
      requesterName: 'Neha Sharma',
      customerEmail: 'mis3@yacca.in',
      customerPhone: '9258296097',
      companyName: 'YACCA PHARMACEUTICALS PV...',
      status: 'Resolved',
      priority: 'P1 - Very Urgent',
      department: 'Technical Support',
      sheetType: 'MBT/TMA',
      supportPersonName: 'Priya Patel',
      screenshotUrl: null,
      createdTs: now - (6 * dayMs + 9.1 * hrMs),
      resolvedTs: now - (6 * dayMs),
      tatHours: 9.06
    },
    {
      id: 'TICK-20541',
      ticketNo: 20541,
      subject: 'OPG Mobility Fleet tracking API key rotation',
      description: 'Regenerated secure bearer tokens and updated fleet gateway.',
      requesterName: 'Gaurav Nautiyal',
      customerEmail: 'mis@opgmobility.com',
      customerPhone: 'Gaurav',
      companyName: 'OPG Mobility',
      status: 'Resolved',
      priority: 'P2 - Urgent',
      department: 'Technical Support',
      sheetType: 'MBT/TMA',
      supportPersonName: 'Rohit Sharma',
      screenshotUrl: null,
      createdTs: now - (7 * dayMs + 8.6 * hrMs),
      resolvedTs: now - (7 * dayMs),
      tatHours: 8.56
    },
    {
      id: 'TICK-20535',
      ticketNo: 20535,
      subject: 'Raunak Electrovision delegate permissions for branch manager',
      description: 'Assigned RBAC role branch_lead with ticket reassignment permissions.',
      requesterName: 'Ravi',
      customerEmail: 'intern@raunakllp.com',
      customerPhone: '65346553',
      companyName: 'Raunak Electrovision LLP',
      status: 'Resolved',
      priority: 'High',
      department: 'Operations',
      sheetType: 'Delegation',
      supportPersonName: 'Anand Shukla',
      screenshotUrl: null,
      createdTs: now - (8 * dayMs + 2.5 * hrMs),
      resolvedTs: now - (8 * dayMs),
      tatHours: 2.45
    },
    {
      id: 'TICK-20533',
      ticketNo: 20533,
      subject: 'Shivam Irrigation Google Sheets Trigger Re-installation',
      description: 'Reinstalled hourly escalation triggers and refreshed OAuth quota.',
      requesterName: 'Anand Shukla',
      customerEmail: 'anandshukla1250@gmail.com',
      customerPhone: '8571851604',
      companyName: 'Shivam Irrigation works Pvt Lt',
      status: 'Resolved',
      priority: 'P1 - Very Urgent',
      department: 'Automation Engineering',
      sheetType: 'MBAI 36',
      supportPersonName: 'Rohit Sharma',
      screenshotUrl: null,
      createdTs: now - (9 * dayMs + 2.6 * hrMs),
      resolvedTs: now - (9 * dayMs),
      tatHours: 2.57
    },
    {
      id: 'TICK-20529',
      ticketNo: 20529,
      subject: 'Export invoice custom layout formatting issue',
      description: 'Corrected GST & currency formatting on PDF export template.',
      requesterName: 'Raviraj',
      customerEmail: 'export@sankalpalloys.com',
      customerPhone: '8850238197',
      companyName: 'Sankalp alloys Pvt Ltd',
      status: 'Resolved',
      priority: 'P1 - Very Urgent',
      department: 'Finance & Billing',
      sheetType: 'Tech Alumni',
      supportPersonName: 'Priya Patel',
      screenshotUrl: null,
      createdTs: now - (10 * dayMs + 4.4 * hrMs),
      resolvedTs: now - (10 * dayMs),
      tatHours: 4.38
    },
    {
      id: 'TICK-20522',
      ticketNo: 20522,
      subject: 'Sankalp alloys quotation approval bottleneck',
      description: 'Streamlined multi-level approval pipeline to skip absent managers.',
      requesterName: 'Raviraj',
      customerEmail: 'export@sankalpalloys.com',
      customerPhone: '8850238197',
      companyName: 'Sankalp alloys Pvt Ltd',
      status: 'Resolved',
      priority: 'P1 - Very Urgent',
      department: 'Operations',
      sheetType: 'Tech Alumni',
      supportPersonName: 'Rohit Sharma',
      screenshotUrl: null,
      createdTs: now - (11 * dayMs + 7 * hrMs),
      resolvedTs: now - (11 * dayMs),
      tatHours: 7.01
    }
  ];

  for (const t of sampleTickets) {
    try {
      await connection.execute(`
        INSERT INTO tickets (
          id, organizationId, ticketNo, subject, description, requesterName, 
          customerEmail, customerPhone, companyName, status, priority, 
          department, sheetType, supportPersonName, screenshotUrl, tatHours, 
          createdTs, resolvedTs, updatedTs
        ) VALUES (?, 'ORG-DEFAULT', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ON DUPLICATE KEY UPDATE 
          ticketNo=VALUES(ticketNo), subject=VALUES(subject), description=VALUES(description),
          requesterName=VALUES(requesterName), customerEmail=VALUES(customerEmail),
          customerPhone=VALUES(customerPhone), companyName=VALUES(companyName),
          status=VALUES(status), priority=VALUES(priority), sheetType=VALUES(sheetType),
          supportPersonName=VALUES(supportPersonName), screenshotUrl=VALUES(screenshotUrl),
          tatHours=VALUES(tatHours), resolvedTs=VALUES(resolvedTs), createdTs=VALUES(createdTs), updatedTs=VALUES(updatedTs)
      `, [
        t.id, t.ticketNo, t.subject, t.description, t.requesterName,
        t.customerEmail, t.customerPhone, t.companyName, t.status, t.priority,
        t.department, t.sheetType, t.supportPersonName, t.screenshotUrl, t.tatHours,
        t.createdTs, t.resolvedTs, t.resolvedTs || t.createdTs
      ]);
    } catch (err) {
      console.error(`Error inserting ${t.id}:`, err.message);
    }
  }

  console.log(`Seeded ${sampleTickets.length} high-fidelity tickets matching screenshots!`);
  await connection.end();
}

migrate().catch(console.error);
