const mysql = require('mysql2/promise');

async function checkPasswords() {
    const passwords = ["", "root", "1234", "12345", "123456", "password", "admin", "mysql", "root123", "123", "0000"];

    console.log("Checking common passwords for root user...");

    for (let p of passwords) {
        try {
            const conn = await mysql.createConnection({
                host: 'localhost',
                user: 'root',
                password: p
            });
            console.log(`\n✅ SUCCESS! Found your password: "${p}"`);
            await conn.end();
            return p;
        } catch (e) {
            process.stdout.write('.');
        }
    }
    console.log("\n❌ Could not find the password in the common list.");
    return null;
}

checkPasswords();
