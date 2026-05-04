import { PrismaClient } from '../src/generated/prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

async function main() {
  // Dar saldo a todas las wallets existentes que tengan balance 0
  const wallets = await prisma.wallet.findMany({
    where: { balance: 0n }
  });

  for (const wallet of wallets) {
    await prisma.wallet.update({
      where: { id: wallet.id },
      data: { balance: BigInt(100000) }, // $1000.00
    });
    console.log(`Seed: wallet ${wallet.id} actualizada con $1000.00`);
  }

  if (wallets.length === 0) {
    console.log('Seed: no hay wallets con balance 0');
  }
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());