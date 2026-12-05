const bcrypt = require('bcryptjs');
const db = require('./config/database');
const fs = require('fs');

async function repairHashes() {
    try {
        const adminHash = bcrypt.hashSync('admin123', 10);
        const userHash = bcrypt.hashSync('user123', 10);

        console.log("New Admin Hash:", adminHash);
        console.log("New User Hash:", userHash);

        // Update MySQL database directly using project DB connection pool
        await db.query('UPDATE users SET password_hash = ? WHERE role = ?', [adminHash, 'admin']);
        await db.query('UPDATE users SET password_hash = ? WHERE role != ?', [userHash, 'admin']);
        
        console.log("MySQL successfully updated with correct hashes.");

        // Repair SQL files using regex
        const files = ['../database/seed.sql', '../drive-nest.sql'];
        
        for (const file of files) {
            let content = fs.readFileSync(file, 'utf8');
            
            // Re-apply fake dummy hash and stringly replaced hashes correctly
            // Replace any "$2a$10$..." string or any corrupted string with userHash universally
            // Since we previously mutated the file, it has some $2a$10$ strings.
            content = content.replace(/'\$2a\$10\$[^']+'/g, `'${userHash}'`);
            
            // Re-instate the specific admin hash correctly
            content = content.replace(/\('admin@drivenest\.com', '[^']+',/, `('admin@drivenest.com', '${adminHash}',`);

            fs.writeFileSync(file, content);
            console.log(`Repaired ${file}`);
        }

        process.exit(0);
    } catch (e) {
        console.error("Error repairing hashes:", e);
        process.exit(1);
    }
}

repairHashes();
