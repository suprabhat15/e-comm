import { PrismaClient } from '@prisma/client';
import { withAccelerate } from '@prisma/extension-accelerate';
import 'dotenv/config';

const prisma = new PrismaClient({
  accelerateUrl: process.env.DATABASE_URL,
}).$extends(withAccelerate());

async function diagnose() {
  try {
    console.log('--- Testing User Model ---');
    const user = await prisma.user.findFirst();
    console.log('User query success:', !!user);
    if (user) console.log('User fields:', Object.keys(user));

    console.log('\n--- Testing Verification Model ---');
    const verification = await prisma.verification.findFirst();
    console.log('Verification query success:', !!verification);
    if (verification) console.log('Verification fields:', Object.keys(verification));

    console.log('\n--- Testing Account Model ---');
    const account = await prisma.account.findFirst();
    console.log('Account query success:', !!account);
    if (account) console.log('Account fields:', Object.keys(account));

  } catch (e: any) {
    console.error('\n--- QUERY FAILED ---');
    console.error('Error Code:', e.code);
    console.error('Error Message:', e.message);
    if (e.meta) console.error('Meta:', JSON.stringify(e.meta, null, 2));
  } finally {
    await (prisma as any).$disconnect();
  }
}

diagnose();
