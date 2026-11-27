import mongoose from 'mongoose';

const petSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  species: { type: String, required: true, enum: ['dog', 'cat', 'rabbit', 'bird', 'other'], lowercase: true },
  breed: { type: String, trim: true, default: 'Mixed' },
  age: { type: Number, required: true, min: 0 },
  gender: { type: String, enum: ['male', 'female'], default: 'male' },
  vaccinated: { type: Boolean, default: false },
  description: String,
  photoUrl: String,
  status: { type: String, enum: ['available', 'adopted'], default: 'available' },
  shelter: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
}, { timestamps: true });

petSchema.index({ species: 1, breed: 1, age: 1 });
export default mongoose.model('Pet', petSchema);
