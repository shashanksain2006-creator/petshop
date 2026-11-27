# PawHome – Pet Adoption Portal

MERN app. Roles: **adopter**, **shelter**, **admin**. Collections: User, Pet, Application, Favourite.

## Run it
```bash
# 1. API
cd server && cp .env.example .env     # edit MONGO_URI / JWT_SECRET
npm install
npm run seed                          # creates the admin user from .env
npm run dev                           # http://localhost:5000

# 2. Client (new terminal)
cd client && npm install && npm run dev   # http://localhost:5173 (proxies /api to :5000)
```

## API summary
| Method | Route | Who |
|---|---|---|
| POST | /api/auth/register, /login; GET /me | public / any |
| GET | /api/pets?species=&breed=&minAge=&maxAge=&vaccinated=&page= | public |
| GET | /api/pets/:id | public |
| GET | /api/pets/mine | shelter, admin |
| POST | /api/pets | shelter |
| PUT/DELETE | /api/pets/:id | owner shelter, admin |
| POST | /api/applications | adopter |
| GET | /api/applications/mine | adopter |
| GET | /api/applications/shelter | shelter, admin |
| PATCH | /api/applications/:id/status  `{status:'approved'|'rejected'}` | owner shelter, admin |
| GET/POST/DELETE | /api/favourites[/:petId] | logged in |
| GET | /api/stats/shelter | shelter, admin |
| GET/DELETE | /api/admin/users[/:id] | admin |

## Design notes
- Admin cannot self-register; the seed script creates one.
- Approving an application marks the pet `adopted` and auto-rejects other pending applications for it.
- Unique indexes stop duplicate applications and duplicate favourites.
- Dashboard uses MongoDB aggregation: adoptions per month (`$group` on `$year/$month` of `decidedAt`), pets by species, applications by status.
