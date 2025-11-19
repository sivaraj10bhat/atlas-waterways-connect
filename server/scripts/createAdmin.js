import bcrypt from 'bcrypt';
import { randomUUID } from 'crypto';
import db from '../database/db.js';

// Usage: node server/scripts/createAdmin.js email@example.com password
(async function() {
  try {
    const args = process.argv.slice(2);
    if (args.length < 2) {
      console.error('Usage: node server/scripts/createAdmin.js <email> <password> [full_name]');
      process.exit(1);
    }
    const [email, password, full_name] = args;
    const existing = await db.getUserByEmail(email);
    if (existing) {
      console.error('User already exists:', email);
      process.exit(1);
    }
    const hash = await bcrypt.hash(password, 10);
    const userId = randomUUID();
    const user = await db.createUser({ user_id: userId, full_name: full_name || 'Admin', email, phone: null, password_hash: hash, user_type: 'admin', email_verified: 1 });
    console.log('Admin user created:');
    console.log({ user_id: user.user_id, email: user.email, full_name: user.full_name });
    process.exit(0);
  } catch (err) {
    console.error('Failed to create admin:', err);
    process.exit(1);
  }
})();
