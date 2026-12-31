import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { PrismaClient } from '@prisma/client';
import validator from 'validator';
const prisma = new PrismaClient();

//for signup
export const register = async (req, res) => {
  try {
    const { Name, Email, Password } = req.body;
    if (!Name || !Email || !Password) {
      return res.status(400).json({ error: 'All fields are required.' });
    }

    if (!validator.isEmail(Email)) {
      return res.status(400).json({ error: 'Please enter a valid email.' });
    }

    if (!validator.isStrongPassword(Password, { minLength: 6 })) {
      return res.status(400).json({ error: 'Password must be at least 6 characters.' });
    }

    const existing = await prisma.user.findUnique({ where: { Email } });
    if (existing) {
      return res.status(409).json({ error: 'Email already registered.' });
    }

    const salt= await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(Password, salt);

    const user = await prisma.user.create({
      data: { Name, Email, Password: hashedPassword },
      select: { UID: true, Name: true, Email: true },
    });

    res.status(201).json({ message: 'User registered', user });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

//login page
export const login = async (req, res) => {
  try {
    const { Email, Password } = req.body;
    const user = await prisma.user.findUnique({ where: { Email } });
    const passwordMatch = await bcrypt.compare(Password, user.Password);

    if (!user || !passwordMatch) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    const token = jwt.sign(
      { UID: user.UID, Email: user.Email, Name: user.Name },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.json({
      token,
      user: { UID: user.UID, Name: user.Name, Email: user.Email },
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

//for delete account
export const deleteAccount = async (req, res) => {
  try {
    const UID = req.user.UID;
    await prisma.user.delete({ where: { UID } });
    res.json({ message: 'Account deleted successfully.' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  } 
}


