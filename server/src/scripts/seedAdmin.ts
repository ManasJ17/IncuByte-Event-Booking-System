import '../config/loadEnv';
import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { User } from '../models/User';

async function seedAdmin() {
  if (process.env.NODE_ENV === 'production') throw new Error('The development admin seed is disabled in production.');
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error('MONGODB_URI is required.');
  const email = process.env.ADMIN_EMAIL || 'admin@eventhub.local';
  const password = process.env.ADMIN_PASSWORD || 'Admin@12345';
  const name = process.env.ADMIN_NAME || 'EventHub Admin';
  await mongoose.connect(uri);
  try {
    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) {
      console.log('Development admin already exists; no changes made.');
      return;
    }
    await User.create({ name, email, passwordHash: await bcrypt.hash(password, 12), role: 'admin' });
    console.log('Development admin account created.');
  } finally {
    await mongoose.disconnect();
  }
}

seedAdmin().catch((error: unknown) => {
  console.error('Unable to seed the development admin.', error);
  process.exitCode = 1;
});
