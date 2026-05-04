import { defineConfig } from 'prisma/config';

export default defineConfig({
  earlyAccess: true,
  schema: 'prisma/schema.prisma',
  datasourceUrl: process.env.DATABASE_URL ?? 'postgresql://admin:admin@postgres:5432/games',
});