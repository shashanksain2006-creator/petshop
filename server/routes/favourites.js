import { Router } from 'express';
import Favourite from '../models/Favourite.js';
import Pet from '../models/Pet.js';
import { protect } from '../middleware/auth.js';

const router = Router();
router.use(protect);

router.get('/', async (req, res) => {
  const favs = await Favourite.find({ user: req.user._id })
    .populate({ path: 'pet', populate: { path: 'shelter', select: 'shelterName name' } }).sort('-createdAt');
  res.json(favs.filter((f) => f.pet).map((f) => f.pet));
});

router.post('/:petId', async (req, res) => {
  if (!(await Pet.exists({ _id: req.params.petId }))) return res.status(404).json({ message: 'Pet not found' });
  await Favourite.updateOne({ user: req.user._id, pet: req.params.petId }, {}, { upsert: true });
  res.status(201).json({ message: 'Added to favourites' });
});

router.delete('/:petId', async (req, res) => {
  await Favourite.deleteOne({ user: req.user._id, pet: req.params.petId });
  res.json({ message: 'Removed from favourites' });
});

export default router;
