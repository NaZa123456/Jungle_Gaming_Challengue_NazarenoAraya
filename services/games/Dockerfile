FROM oven/bun:1-alpine

WORKDIR /app

COPY package.json ./
RUN bun install

COPY . .

RUN bunx --bun prisma generate

EXPOSE 4001

CMD ["sh", "-c", "bunx prisma db push --schema prisma/schema.prisma --url postgresql://admin:admin@postgres:5432/games && bun run src/main.ts"]