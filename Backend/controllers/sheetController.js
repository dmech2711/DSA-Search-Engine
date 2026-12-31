import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();
import { searchProblemsByQuery } from './searchController.js';

// 1. Get all sheets of logged-in user
export const getMySheets = async (req, res) => {
  try {
    const sheets = await prisma.sheet.findMany({
      where: { UID: req.user.UID },
      include: {
        problems: {
          include: { problem: true },
        },
      },
    });
    res.json({ sheets: sheets });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// 2. Create a new sheet
export const createSheet = async (req, res) => {
  try {
    const { Title } = req.body;
    if (!Title || !Title.trim()) {
      return res.status(400).json({ error: 'Sheet title is required.' });
    }

    const sheet = await prisma.sheet.create({
      data: {
        Title: Title.trim(),
        UID: req.user.UID,
      },
    });
    res.status(201).json(sheet);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// 3. Delete a sheet (only if it belongs to logged-in user)
export const deleteSheet = async (req, res) => {
  try {
    const { sid } = req.params;

    const deleted = await prisma.sheet.deleteMany({
      where: { SID: sid, UID: req.user.UID },
    });

    if (deleted.count === 0) {
      return res.status(404).json({ error: 'Sheet not found or unauthorized.' });
    }

    res.json({ message: 'Sheet deleted successfully.' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// 4. Add a problem to a sheet
export const addProblemToSheet = async (req, res) => {
  try {
    const { sid } = req.params;
    const { PID } = req.body;

    if (!PID) {
      return res.status(400).json({ error: 'PID is required.' });
    }

    //user sheet checker
    const sheet = await prisma.sheet.findFirst({
      where: { SID: sid, UID: req.user.UID },
    });
    if (!sheet) {
      return res.status(404).json({ error: 'Sheet not found or unauthorized.' });
    }

    const entry = await prisma.sheet_problems.create({
      data: { SID: sid, PID },
    });

    res.status(201).json({ "message": "Problem added to sheet.", entry });
  } catch (err) {
    if (err.code === 'P2002') {
      return res.status(409).json({ error: 'Problem already in this sheet.' });
    }
    if (err.code === 'P2003') {
      return res.status(404).json({ error: 'Problem not found.' });
    }
    res.status(500).json({ error: err.message });
  }
};

// 5. Remove a problem from a sheet
export const removeProblemFromSheet = async (req, res) => {
  try {
    const { sid, pid } = req.params;

    //user sheet checker
    const sheet = await prisma.sheet.findFirst({
      where: { SID: sid, UID: req.user.UID },
    });
    if (!sheet) {
      return res.status(404).json({ error: 'Sheet not found or unauthorized.' });
    }

    await prisma.sheet_problems.deleteMany({
      where: { SID: sid, PID: pid },
    });

    res.status(200).json({ message: 'Problem removed from sheet.' });

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};


// 6. Generate a new sheet using Gemini LLM + pgvector search
export const generateSheet = async (req, res) => {
  try {
    const { prompt, sheetTitle } = req.body;
    const UID = req.user.UID;

    if (!prompt || !prompt.trim()) {
      return res.status(400).json({ error: 'Prompt is required.' });
    }

    const sarvam_url = `https://api.sarvam.ai/v1/chat/completions`;
    const llmRes = await fetch(sarvam_url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'api-subscription-key': process.env.API_KEY_SARVAM,
      },
      body: JSON.stringify({
        model: 'sarvam-105b',
        messages: [
          {
            role: 'system',
            content: `You are a DSA sheet planner. 
                      Return ONLY valid JSON in this 
                      exact format: {"sections": [{"topic": "string", "count": number}]}. 
                      Do not include markdown backticks or any extra text. 
                      Keep total count reasonable (20 to 50).`,
          },
          {
            role: 'user',
            content: prompt.trim(),
          },
        ],
        temperature: 0.2,
      }),
    });

    if (!llmRes.ok) {
      const errText = await llmRes.text();
      throw new Error(`Sarvam API failed (${llmRes.status}): ${errText}`);
    }

    const llmData = await llmRes.json();
    const rawText = llmData?.choices?.[0]?.message?.content?.trim();

    if (!rawText) {
      throw new Error('Empty response from Sarvam API');
    }

    const parsed = JSON.parse(rawText);

    const seen = new Set();
    const allProblems = [];

    for (const section of parsed.sections || []) {
      const matches = await searchProblemsByQuery(section.topic, section.count || 5);
      for (const p of matches) {
        if (!seen.has(p.Pid)) {
          seen.add(p.Pid);
          allProblems.push(p);
        }
      }
    }

    const sheet = await prisma.sheet.create({
      data: {
        Title: sheetTitle?.trim() || 'Custom DSA Sheet',
        UID: UID,
      },
    });

    if (allProblems.length > 0) {
      await prisma.sheet_problems.createMany({
        data: allProblems.map((p) => ({
          SID: sheet.SID,
          PID: p.Pid,
        })),
        skipDuplicates: true,
      });
    }

    res.status(201).json({
      sheet: sheet,
      count: allProblems.length,
      problems: allProblems,
    });
  } catch (err) {
    console.error('Generate Sheet Error:', err);
    res.status(500).json({ error: err.message });
  }
};