import bcrypt from 'bcrypt';
import db from '../database/db.js';
import { randomUUID } from 'crypto';

// Usage: node server/scripts/seedAdmins.js
// This script will create three admin accounts in the admin_users table.

(async function () {
  try {
    const admins = [
      { username: 'admin1', password: 'Passw0rd!1' },
      { username: 'admin2', password: 'Passw0rd!2' },
      { username: 'admin3', password: 'Passw0rd!3' },
    ];

    for (const a of admins) {
      const existing = await db.getAdminByUsername ? await db.getAdminByUsername(a.username) : null;
      if (existing) {
        console.log('Already exists, skipping:', a.username);
        continue;
      }
      const hash = await bcrypt.hash(a.password, 10);
      const created = await db.createAdmin({ admin_id: randomUUID(), username: a.username, password_hash: hash });
      console.log('Created admin:', { admin_id: created.admin_id, username: created.username });
    }

    console.log('\nAdmins seeded successfully. Credentials:');
    admins.forEach((a) => console.log(`- ${a.username} / ${a.password}`));
    process.exit(0);
  } catch (err) {
    console.error('Failed to seed admins:', err);
    process.exit(1);
  }
})();
