import { Router } from 'express';
import Pet from '../models/Pet.js';
import Application from '../models/Application.js';
import Favourite from '../models/Favourite.js';
import { protect, allow } from '../middleware/auth.js';

const router = Router();
const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

router.get('/', async (req, res) => {
  const { species, breed, minAge, maxAge, vaccinated, page = 1, limit = 12 } = req.query;
  const q = { status: 'available' };
  if (species) q.species = species.toLowerCase();
  if (breed) q.breed = { $regex: escapeRegex(breed), $options: 'i' };
  if (vaccinated === 'true') q.vaccinated = true;
  if (minAge || maxAge) {
    q.age = {};
    if (minAge) q.age.$gte = Number(minAge);
    if (maxAge) q.age.$lte = Number(maxAge);
  }
  const skip = (Math.max(Number(page), 1) - 1) * Number(limit);
  const [pets, total] = await Promise.all([
    Pet.find(q).populate('shelter', 'shelterName name').sort('-createdAt').skip(skip).limit(Number(limit)),
    Pet.countDocuments(q),
  ]);
  res.json({ pets, total, page: Number(page), pages: Math.ceil(total / Number(limit)) });
});

router.get('/mine', protect, allow('shelter', 'admin'), async (req, res) => {
  const filter = req.user.role === 'admin' ? {} : { shelter: req.user._id };
  res.json(await Pet.find(filter).sort('-createdAt'));
});

router.get('/:id', async (req, res) => {
  try {
    const pet = await Pet.findById(req.params.id).populate('shelter', 'shelterName name email phone');
    if (!pet) return res.status(404).json({ message: 'Pet not found' });
    res.json(pet);
  } catch { res.status(400).json({ message: 'Invalid pet id' }); }
});

router.post('/', protect, allow('shelter'), async (req, res) => {
  try {
    const { name, species, breed, age, gender, vaccinated, description, photoUrl } = req.body;
    const pet = await Pet.create({ name, species, breed, age, gender, vaccinated, description, photoUrl, shelter: req.user._id });
    res.status(201).json(pet);
  } catch (e) { res.status(400).json({ message: e.message }); }
});

const ownerOrAdmin = async (req, res) => {
  const pet = await Pet.findById(req.params.id);
  if (!pet) { res.status(404).json({ message: 'Pet not found' }); return null; }
  if (req.user.role !== 'admin' && !pet.shelter.equals(req.user._id)) {
    res.status(403).json({ message: 'You can only manage your own listings' }); return null;
  }
  return pet;
};

router.put('/:id', protect, allow('shelter', 'admin'), async (req, res) => {
  try {
    const pet = await ownerOrAdmin(req, res); if (!pet) return;
    ['name', 'species', 'breed', 'age', 'gender', 'vaccinated', 'description', 'photoUrl', 'status']
      .forEach((f) => { if (req.body[f] !== undefined) pet[f] = req.body[f]; });
    await pet.save();
    res.json(pet);
  } catch (e) { res.status(400).json({ message: e.message }); }
});

router.delete('/:id', protect, allow('shelter', 'admin'), async (req, res) => {
  const pet = await ownerOrAdmin(req, res); if (!pet) return;
  await Promise.all([pet.deleteOne(), Application.deleteMany({ pet: pet._id }), Favourite.deleteMany({ pet: pet._id })]);
  res.json({ message: 'Pet deleted' });
});

export default router;
