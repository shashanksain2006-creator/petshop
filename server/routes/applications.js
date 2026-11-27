import { Router } from 'express';
import Application from '../models/Application.js';
import Pet from '../models/Pet.js';
import { protect, allow } from '../middleware/auth.js';

const router = Router();
router.use(protect);

router.post('/', allow('adopter'), async (req, res) => {
  try {
    const { petId, message } = req.body;
    const pet = await Pet.findById(petId);
    if (!pet) return res.status(404).json({ message: 'Pet not found' });
    if (pet.status !== 'available') return res.status(400).json({ message: 'This pet has already been adopted' });
    const app = await Application.create({ pet: pet._id, adopter: req.user._id, shelter: pet.shelter, message });
    res.status(201).json(app);
  } catch (e) {
    if (e.code === 11000) return res.status(409).json({ message: 'You have already applied for this pet' });
    res.status(400).json({ message: e.message });
  }
});

router.get('/mine', allow('adopter'), async (req, res) => {
  res.json(await Application.find({ adopter: req.user._id }).populate('pet', 'name species breed photoUrl status').sort('-createdAt'));
});

router.get('/shelter', allow('shelter', 'admin'), async (req, res) => {
  const filter = req.user.role === 'admin' ? {} : { shelter: req.user._id };
  res.json(await Application.find(filter)
    .populate('pet', 'name species photoUrl status')
    .populate('adopter', 'name email phone')
    .sort('-createdAt'));
});

// pending -> approved | rejected
router.patch('/:id/status', allow('shelter', 'admin'), async (req, res) => {
  const { status } = req.body;
  if (!['approved', 'rejected'].includes(status)) return res.status(400).json({ message: 'Status must be approved or rejected' });
  const app = await Application.findById(req.params.id);
  if (!app) return res.status(404).json({ message: 'Application not found' });
  if (req.user.role !== 'admin' && !app.shelter.equals(req.user._id)) return res.status(403).json({ message: 'Not your application to review' });
  if (app.status !== 'pending') return res.status(400).json({ message: `Already ${app.status}` });

  app.status = status;
  app.decidedAt = new Date();
  await app.save();

  if (status === 'approved') {
    await Pet.findByIdAndUpdate(app.pet, { status: 'adopted' });
    await Application.updateMany(
      { pet: app.pet, _id: { $ne: app._id }, status: 'pending' },
      { status: 'rejected', decidedAt: new Date() }
    );
  }
  res.json(app);
});

export default router;
