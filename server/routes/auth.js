import { Router } from 'express';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { protect } from '../middleware/auth.js';

const router = Router();
const sign = (u) => jwt.sign({ id: u._id }, process.env.JWT_SECRET, { expiresIn: '7d' });
const publicUser = (u) => ({ id: u._id, name: u.name, email: u.email, role: u.role, shelterName: u.shelterName });

router.post('/register', async (req, res) => {
  try {
    const { name, email, password, role, shelterName, phone } = req.body;
    if (!name || !email || !password) return res.status(400).json({ message: 'Name, email and password are required' });
    if (await User.findOne({ email: email.toLowerCase() })) return res.status(409).json({ message: 'Email already registered' });
    const safeRole = role === 'shelter' ? 'shelter' : 'adopter'; // admin can never self-register
    const user = await User.create({ name, email, password, role: safeRole, shelterName, phone });
    res.status(201).json({ token: sign(user), user: publicUser(user) });
  } catch (e) { res.status(400).json({ message: e.message }); }
});

router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email: (email || '').toLowerCase() }).select('+password');
  if (!user || !(await user.matches(password || ''))) return res.status(401).json({ message: 'Incorrect email or password' });
  res.json({ token: sign(user), user: publicUser(user) });
});

router.get('/me', protect, (req, res) => res.json({ user: publicUser(req.user) }));

export default router;
