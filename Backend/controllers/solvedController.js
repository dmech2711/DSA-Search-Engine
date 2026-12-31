import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

export const getSolvedProblems = async (req, res) => {
  try {
    const UID = req.user.UID;

    const rows = await prisma.solvedQuestion.findMany({
      where: { UID },
      select: { PID: true },
    });

    const solvedPids = rows.map((row) => row.PID);

    res.json({
      solvedCount: solvedPids.length,
      SolvedProblems:solvedPids,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const toggleSolved = async (req, res) => {
  try {
    const UID = req.user.UID;
    const { PID, solved } = req.body;

    if (!PID) {
      return res.status(400).json({ error: 'PID is required.' });
    }

    //add the question
    if (solved === true) {
      const record = await prisma.solvedQuestion.upsert({
        where: { UID_PID: { UID, PID } },
        update: {},
        create: { UID, PID },
      });
      return res.status(200).json({ solved: true, record });
    } 
    
    //remove the question
    else {
      await prisma.solvedQuestion.deleteMany({
        where: { UID, PID },
      });
      return res.status(200).json({ solved: false });
    }
  } catch (err) {
    if (err.code === 'P2003') {
      return res.status(404).json({ error: 'Problem not found.' });
    }
    res.status(500).json({ error: err.message });
  }
};


export const getStreak = async (req, res) => {
  try {
    const UID = req.user.UID;

    //fetch all solved questions for this user
    const rows = await prisma.solvedQuestion.findMany({
      where: { UID },
      select: { solvedAt: true },
      orderBy: { solvedAt: 'desc' },
    });

    if (rows.length === 0) {
      return res.json({ currentStreak: 0, maxStreak: 0, calendar: {} });
    }

    //date wise grouping for heatmap
    const calendar = {};
    for (const row of rows) {
      const dateStr = row.solvedAt.toLocaleDateString('en-CA', {
        timeZone: 'Asia/Kolkata',
      }); // "YYYY-MM-DD" format
      calendar[dateStr] = (calendar[dateStr] || 0) + 1;
    }
    const uniqueDates = Object.keys(calendar).sort((a, b) => (a < b ? 1 : -1));

    const today = new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });
    const yesterdayDate = new Date();
    yesterdayDate.setDate(yesterdayDate.getDate() - 1);
    const yesterday = yesterdayDate.toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });

    //current streak 
    let currentStreak = 0;
    if (uniqueDates[0] === today || uniqueDates[0] === yesterday) {
      currentStreak = 1;
      for (let i = 0; i < uniqueDates.length - 1; i++) {
        const d1 = new Date(uniqueDates[i]);
        const d2 = new Date(uniqueDates[i + 1]);
        const diffDays = (d1 - d2) / (1000 * 60 * 60 * 24);
        if (diffDays === 1) currentStreak++;
        else break;
      }
    }

    //Max Streak
    let maxStreak = 1;
    let temp = 1;
    for (let i = 0; i < uniqueDates.length - 1; i++) {
      const d1 = new Date(uniqueDates[i]);
      const d2 = new Date(uniqueDates[i + 1]);
      const diffDays = (d1 - d2) / (1000 * 60 * 60 * 24);
      if (diffDays === 1) {
        temp++;
        maxStreak = Math.max(maxStreak, temp);
      } else {
        temp = 1;
      }
    }

    res.json({ currentStreak, maxStreak, calendar });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};