import 'dotenv/config';
import mongoose from 'mongoose';
import User from './models/User.js';
import Pet from './models/Pet.js';

await mongoose.connect(process.env.MONGO_URI);

// Demo shelter (created once)
let shelter = await User.findOne({ email: 'shelter@pawhome.test' });
if (!shelter) {
  shelter = await User.create({
    name: 'Demo Shelter',
    email: 'shelter@pawhome.test',
    password: 'Shelter@123',
    role: 'shelter',
    shelterName: 'Happy Tails Shelter',
  });
}

// Keyword-based photos; "lock" keeps the same image each time
const photo = (keyword, n) => `https://loremflickr.com/600/400/${keyword}?lock=${n}`;

const pets = [
  { name: 'Buddy',   species: 'dog',    breed: 'Labrador Retriever', age: 3,   gender: 'male',   vaccinated: true,  photoUrl: photo('labrador', 1),    description: 'Friendly, loves fetch and swimming.' },
  { name: 'Bella',   species: 'dog',    breed: 'Golden Retriever',   age: 2,   gender: 'female', vaccinated: true,  photoUrl: photo('golden,retriever', 2), description: 'Gentle with kids and other pets.' },
  { name: 'Max',     species: 'dog',    breed: 'Beagle',             age: 5,   gender: 'male',   vaccinated: false, photoUrl: photo('beagle', 3),      description: 'Curious nose, needs daily walks.' },
  { name: 'Rocky',   species: 'dog',    breed: 'German Shepherd',    age: 4,   gender: 'male',   vaccinated: true,  photoUrl: photo('germanshepherd', 4), description: 'Loyal and smart, great guard dog.' },
  { name: 'Daisy',   species: 'dog',    breed: 'Indian Pariah',      age: 1,   gender: 'female', vaccinated: true,  photoUrl: photo('dog,puppy', 5),   description: 'Healthy, playful street-rescue pup.' },
  { name: 'Luna',    species: 'cat',    breed: 'Siamese',            age: 2,   gender: 'female', vaccinated: true,  photoUrl: photo('siamese,cat', 6), description: 'Calm lap cat with a loud voice.' },
  { name: 'Oliver',  species: 'cat',    breed: 'Persian',            age: 6,   gender: 'male',   vaccinated: true,  photoUrl: photo('persian,cat', 7), description: 'Fluffy, quiet, loves grooming.' },
  { name: 'Milo',    species: 'cat',    breed: 'Maine Coon',         age: 3,   gender: 'male',   vaccinated: false, photoUrl: photo('mainecoon', 8),   description: 'Big, gentle, follows you around.' },
  { name: 'Misty',   species: 'cat',    breed: 'Domestic Shorthair', age: 0.5, gender: 'female', vaccinated: false, photoUrl: photo('kitten', 9),      description: 'Playful kitten, litter trained.' },
  { name: 'Coco',    species: 'rabbit', breed: 'Holland Lop',        age: 1,   gender: 'female', vaccinated: true,  photoUrl: photo('rabbit', 10),     description: 'Soft, quiet and easy to handle.' },
  { name: 'Thumper', species: 'rabbit', breed: 'Mini Rex',           age: 2,   gender: 'male',   vaccinated: true,  photoUrl: photo('bunny', 11),      description: 'Velvet coat, loves fresh greens.' },
  { name: 'Kiwi',    species: 'bird',   breed: 'Cockatiel',          age: 4,   gender: 'male',   vaccinated: false, photoUrl: photo('cockatiel', 12),  description: 'Loves to whistle along with music.' },
  { name: 'Sky',     species: 'bird',   breed: 'Budgerigar',         age: 1,   gender: 'female', vaccinated: false, photoUrl: photo('budgerigar', 13), description: 'Cheerful and social.' },
  { name: 'Nibbles', species: 'other',  breed: 'Guinea Pig',         age: 2,   gender: 'male',   vaccinated: false, photoUrl: photo('guineapig', 14),  description: 'Squeaks happily at feeding time.' },
];

await Pet.deleteMany({ shelter: shelter._id });          // only removes this demo shelter's pets
await Pet.insertMany(pets.map((p) => ({ ...p, shelter: shelter._id })));

console.log(`Added ${pets.length} pets.`);
console.log('Shelter login: shelter@pawhome.test / Shelter@123');
await mongoose.disconnect();