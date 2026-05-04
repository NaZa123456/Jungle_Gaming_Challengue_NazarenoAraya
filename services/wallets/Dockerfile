FROM oven/bun:1-alpine

WORKDIR /app

COPY package.json ./
RUN bun install

COPY . .

RUN bunx --bun prisma generate

EXPOSE 4002

CMD ["sh", "-c", "bunx prisma migrate deploy && bun run prisma/seed.ts && bun run src/main.ts"]