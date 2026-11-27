import { Router } from 'express';
import User from '../models/User.js';
import Pet from '../models/Pet.js';
import Application from '../models/Application.js';
import Favourite from '../models/Favourite.js';
import { protect, allow } from '../middleware/auth.js';

const router = Router();
router.use(protect, allow('admin'));

router.get('/users', async (req, res) => res.json(await User.find().sort('-createdAt')));

router.delete('/users/:id', async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) return res.status(404).json({ message: 'User not found' });
  if (user.role === 'admin') return res.status(400).json({ message: 'Admins cannot be deleted here' });
  const pets = await Pet.find({ shelter: user._id }).distinct('_id');
  await Promise.all([
    Pet.deleteMany({ shelter: user._id }),
    Application.deleteMany({ $or: [{ adopter: user._id }, { pet: { $in: pets } }] }),
    Favourite.deleteMany({ $or: [{ user: user._id }, { pet: { $in: pets } }] }),
    user.deleteOne(),
  ]);
  res.json({ message: 'User and related data deleted' });
});

export default router;
