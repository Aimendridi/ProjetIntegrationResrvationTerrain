# SmartTerrain - Sports Field Booking Platform

A comprehensive sports field reservation platform built with Next.js 16, Supabase, and modern web technologies.

## Project Overview

SmartTerrain is a full-stack web application that connects sports enthusiasts with available sports terrains. The platform supports three main user roles:

- **Clients/Players**: Browse, book, and review sports fields
- **Field Owners**: List terrains, manage bookings, and track earnings
- **Admins**: Manage the platform, handle disputes, and view analytics

## Tech Stack

- **Frontend**: Next.js 16, React 19, TypeScript, Tailwind CSS
- **UI Components**: shadcn/ui
- **Backend**: Next.js API Routes
- **Database**: Supabase PostgreSQL
- **Authentication**: Supabase Auth
- **Forms**: React Hook Form, Zod
- **Icons**: Lucide React

## Project Structure

```
app/
├── (client)/                    # Client-facing routes
│   ├── dashboard/              # Client dashboard
│   ├── terrains/               # Browse & book terrains
│   │   ├── page.tsx           # Terrain listing
│   │   └── [id]/              # Terrain details & booking
│   └── reservations/           # Reservation management
├── (owner)/                    # Owner-facing routes
│   └── owner/
│       ├── dashboard/          # Owner dashboard
│       └── terrains/
│           ├── new/           # Create new terrain
│           ├── [id]/          # Edit terrain
│           └── [id]/bookings  # View bookings
├── (auth)/                     # Authentication routes
│   └── auth/
│       ├── login/
│       ├── sign-up/
│       ├── callback/
│       └── error/
├── api/                        # API routes
│   ├── terrains/              # Terrain endpoints
│   ├── reservations/          # Booking endpoints
│   ├── owner/                 # Owner endpoints
│   └── auth/                  # Auth endpoints
├── layout.tsx                  # Root layout
└── page.tsx                   # Landing page

lib/
├── db.ts                      # Database utilities
├── supabase/
│   ├── client.ts             # Client-side Supabase
│   ├── server.ts             # Server-side Supabase
│   └── proxy.ts              # Session proxy
components/
└── ui/                        # shadcn/ui components
```

## Database Schema

The application uses 8 main tables:

- **users**: User accounts and profiles
- **terrains**: Sports field listings
- **reservations**: Booking records
- **reviews**: User reviews and ratings
- **payments**: Payment records (for future integration)
- **notifications**: User notifications
- **audit_logs**: Activity logging
- **ENUM types**: user_role, reservation_status, payment_status, notification_type

## Key Features Implemented

### Phase 1: Core Authentication & Database ✅
- User signup and login with Supabase Auth
- Email verification
- Role-based access control (client, owner, admin)
- Secure session management with middleware

### Phase 2: Client Features ✅
- Browse sports terrains with filters (city, sport type, price)
- View detailed terrain information
- Real-time availability and instant booking
- View booking history and upcoming reservations
- Responsive dashboard

### Phase 3: Owner Features ✅
- List new sports terrains
- Manage multiple terrain listings
- View terrain analytics (rating, reviews, bookings)
- Edit terrain information
- Access to bookings management

### Phase 4: API Infrastructure ✅
- RESTful API for terrains, reservations, and reviews
- Error handling and validation
- Authentication middleware
- Database query optimization with indexes

## Getting Started

### Prerequisites
- Node.js 18+
- pnpm (or npm/yarn)
- Supabase account
- Environment variables configured

### Installation

1. Clone the repository
2. Install dependencies:
```bash
pnpm install
```

3. Set up environment variables in `.env.local`:
```
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
```

4. Start the development server:
```bash
pnpm dev
```

5. Open [http://localhost:3000](http://localhost:3000)

## API Endpoints

### Terrains
- `GET /api/terrains` - List all active terrains with filters
- `POST /api/terrains` - Create new terrain (owner only)
- `GET /api/terrains/[id]` - Get terrain details
- `PUT /api/terrains/[id]` - Update terrain (owner only)
- `GET /api/terrains/[id]/reviews` - Get terrain reviews
- `POST /api/terrains/[id]/reviews` - Create review

### Reservations
- `GET /api/reservations` - Get user's reservations
- `POST /api/reservations` - Create new reservation

### Owner
- `GET /api/owner/terrains` - Get owner's terrains

### Authentication
- `GET /api/auth/user-info` - Get current user info

## Environment Variables

Required environment variables (configured automatically by Supabase integration):

```
NEXT_PUBLIC_SUPABASE_URL
NEXT_PUBLIC_SUPABASE_ANON_KEY
NEXT_PUBLIC_DEV_SUPABASE_REDIRECT_URL
```

## Future Enhancements

### Phase 5: Advanced Features
- Stripe payment integration
- Real-time notifications with WebSockets
- Email notifications
- SMS alerts for bookings
- Map view with Leaflet
- User messaging system

### Phase 6: Analytics & Admin
- Admin dashboard with platform analytics
- Revenue tracking
- User management
- Dispute resolution system
- Platform statistics

### Phase 7: Mobile & PWA
- Mobile app optimization
- Progressive Web App (PWA) support
- Push notifications
- Offline functionality

### Phase 8: AI & Recommendations
- AI-powered field recommendations
- Predictive pricing
- Booking trend analysis
- Fraud detection

## Deployment

The application is ready to deploy to Vercel:

1. Connect your GitHub repository to Vercel
2. Configure environment variables in Vercel project settings
3. Deploy with a single click

## Security Considerations

- Row Level Security (RLS) policies on all tables
- Password hashing with bcrypt
- Secure session management with HTTP-only cookies
- CSRF protection
- SQL injection prevention with parameterized queries
- Input validation and sanitization

## Contributing

Guidelines for contributing to SmartTerrain:

1. Create a feature branch
2. Implement changes
3. Test thoroughly
4. Submit a pull request
5. Code review and merge

## License

MIT License - feel free to use this project for learning and development.

## Support

For issues, questions, or feature requests, please open an issue on GitHub or contact the development team.

---

**Last Updated**: May 13, 2026
**Current Version**: 0.1.0 (MVP)
