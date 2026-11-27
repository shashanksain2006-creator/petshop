import { Router } from 'express';
import Application from '../models/Application.js';
import Pet from '../models/Pet.js';
import { protect, allow } from '../middleware/auth.js';

const router = Router();

router.get('/shelter', protect, allow('shelter', 'admin'), async (req, res) => {
  const scope = req.user.role === 'admin' ? {} : { shelter: req.user._id };

  const [adoptionsPerMonth, petsBySpecies, applicationsByStatus] = await Promise.all([
    Application.aggregate([
      { $match: { ...scope, status: 'approved' } },
      { $group: { _id: { y: { $year: '$decidedAt' }, m: { $month: '$decidedAt' } }, count: { $sum: 1 } } },
      { $sort: { '_id.y': 1, '_id.m': 1 } },
      { $project: { _id: 0, count: 1, month: { $concat: [
        { $toString: '$_id.y' }, '-',
        { $cond: [{ $lt: ['$_id.m', 10] }, { $concat: ['0', { $toString: '$_id.m' }] }, { $toString: '$_id.m' }] },
      ] } } },
    ]),
    Pet.aggregate([
      { $match: scope },
      { $group: { _id: '$species', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $project: { _id: 0, species: '$_id', count: 1 } },
    ]),
    Application.aggregate([
      { $match: scope },
      { $group: { _id: '$status', count: { $sum: 1 } } },
      { $project: { _id: 0, status: '$_id', count: 1 } },
    ]),
  ]);

  res.json({ adoptionsPerMonth, petsBySpecies, applicationsByStatus });
});

export default router;
