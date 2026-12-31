import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

export const getAllProblems = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const offset = (page - 1) * limit;

    const [totalCount, problems] = await Promise.all([
      prisma.problems.count(),
      prisma.problems.findMany({
        skip: offset,
        take: limit,
      }),
    ]);

    res.json({
      Problems:problems,
      currentPage: page,
      totalPages: Math.ceil(totalCount / limit),
      totalProblems:totalCount,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};