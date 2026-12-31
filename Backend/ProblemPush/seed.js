import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
import fs from 'fs';

const prisma = new PrismaClient();
const problemsPath='./embedded_problems.json';

async function main() {
  const problems = JSON.parse(fs.readFileSync(problemsPath, 'utf-8'));

  console.log(`Total problems to insert in DB: ${problems.length}`);

  for (const p of problems) {
    const platform = p.url && p.url.includes("leetcode.com") ? "LeetCode" : "Codeforces";
    const vectorStr = `[${p.vector.join(',')}]`;

    await prisma.$executeRaw`
      INSERT INTO "Problems" ("Pid", "Title", "Link", "Tag", "Platform_name", "VectorEmbeddings")
      VALUES (
        gen_random_uuid(),
        ${p.title},
        ${p.url},
        ${p.tags}::text[],
        ${platform},
        ${vectorStr}::vector
      )
      ON CONFLICT ("Link") DO NOTHING;
    `;
  }

  console.log('Finished inserting problems into the database...');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });