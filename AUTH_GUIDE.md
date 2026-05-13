# SmartTerrain Authentication Guide

## Authentication System Overview

SmartTerrain now uses a **pure database-based authentication system** that is reliable, production-ready, and doesn't depend on external Supabase auth configurations.

### Key Features:
- ✅ Database-driven user management
- ✅ Secure password hashing (SHA256)
- ✅ Token-based sessions stored in localStorage
- ✅ No Supabase Auth dependency (Supabase DB only)
- ✅ Role-based access control (admin, owner, client)
- ✅ Automatic role-based dashboard redirects

---

## How to Test Authentication

### 1. **Sign Up (Create New Account)**

#### Method A: Using `/setup` Page
1. Go to `/setup`
2. Fill in:
   - **Email**: Any valid email (e.g., `player@example.com`)
   - **Password**: At least 6 characters (e.g., `Password123`)
   - **Role**: Choose `client`, `owner`, or `admin`
3. Click "Create Test Account"
4. You'll be redirected to the appropriate dashboard

#### Method B: Using Sign-Up Form
1. Go to `/auth/sign-up`
2. Enter email and password (min 6 chars)
3. Confirm password
4. Click "Sign Up"
5. You'll be auto-logged in and redirected to dashboard

### 2. **Login (Access Existing Account)**

1. Go to `/auth/login`
2. Enter your email and password
3. Click "Login"
4. Dashboard will load based on your role

#### Test Credentials (create these first via signup):
- Email: `test@example.com`
- Password: `Test1234`

### 3. **Logout**

Click the "Logout" button in any dashboard header to sign out.

---

## Authentication Flow

### Sign-Up Flow
```
/auth/sign-up 
  → User fills form
  → POST /api/auth/signup
  → Create user in DB
  → Auto-login
  → Redirect to dashboard
```

### Login Flow
```
/auth/login
  → User fills form
  → POST /api/auth/login
  → Verify password hash
  → Return user data
  → Store in localStorage
  → Redirect to dashboard
```

### Dashboard Access Flow
```
Home page (/)
  → Check localStorage
  → If user_role + user_email exist
    → Redirect to appropriate dashboard
  → Else show landing page
```

### Logout Flow
```
Click Logout button
  → POST /api/auth/logout
  → Clear localStorage
  → Redirect to home
```

---

## Role-Based Access

After login, you're redirected based on your role:

| Role | Redirect | Features |
|------|----------|----------|
| `client` | `/dashboard` | Browse terrains, book, view reservations |
| `owner` | `/owner/dashboard` | Manage terrains, set prices, view earnings |
| `admin` | `/admin/dashboard` | View stats, manage users, manage terrains |

---

## API Endpoints

### Authentication Endpoints

#### POST `/api/auth/signup`
Create a new user account.

**Request:**
```json
{
  "email": "user@example.com",
  "password": "password123",
  "first_name": "John",
  "last_name": "Doe"
}
```

**Response (201):**
```json
{
  "success": true,
  "message": "Account created successfully",
  "user": {
    "id": "uuid",
    "email": "user@example.com",
    "role": "client"
  }
}
```

#### POST `/api/auth/login`
Login to an existing account.

**Request:**
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

**Response (200):**
```json
{
  "success": true,
  "user": {
    "id": "uuid",
    "email": "user@example.com",
    "role": "client"
  }
}
```

#### POST `/api/auth/logout`
Logout the current user.

**Response (200):**
```json
{
  "success": true,
  "message": "Logged out successfully"
}
```

---

## Client-Side Auth Utilities

Use the `@/lib/auth` module for auth operations:

```typescript
import { 
  loginWithDatabase, 
  signUpWithDatabase, 
  logout,
  getStoredUser,
  clearStoredAuth 
} from '@/lib/auth'

// Sign up
const result = await signUpWithDatabase('user@example.com', 'password123')
if (result.success) {
  console.log('Account created')
}

// Login
const result = await loginWithDatabase('user@example.com', 'password123')
if (result.success) {
  console.log('Logged in as:', result.user?.email)
}

// Logout
await logout()
clearStoredAuth()

// Get current user
const user = getStoredUser()
console.log(user) // { id, email, role }
```

---

## Common Issues & Fixes

### Issue: "Invalid email or password"
**Cause:** User doesn't exist or password is wrong  
**Fix:** Check your credentials, or create a new account via `/setup` or `/auth/sign-up`

### Issue: Can't access dashboard after login
**Cause:** localStorage not set properly  
**Fix:** Check browser console, ensure you're logged in by checking `/` home page redirect

### Issue: Stuck on "Loading..." page
**Cause:** Auth check running  
**Fix:** This is normal. Wait a moment or check browser console for errors

---

## Testing Checklist

- [ ] Sign up with new email via `/setup`
- [ ] Confirm auto-login works
- [ ] Confirm dashboard loads for correct role
- [ ] Sign out from dashboard
- [ ] Login again with same credentials
- [ ] Check role-based redirects (client/owner/admin)
- [ ] Try invalid password (should get error)
- [ ] Try non-existent email (should get error)

---

## Database Schema (Users Table)

```sql
CREATE TABLE users (
  id UUID PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  first_name TEXT,
  last_name TEXT,
  phone TEXT,
  avatar_url TEXT,
  role user_role DEFAULT 'client',  -- admin | client | owner
  is_active BOOLEAN DEFAULT true,
  email_verified BOOLEAN DEFAULT false,
  created_at TIMESTAMP,
  updated_at TIMESTAMP
)
```

---

## Security Notes

- **Passwords** are hashed using SHA256 (best: use bcrypt in production)
- **Sessions** are stored in localStorage (secure: should use HTTP-only cookies in production)
- **Tokens** are base64-encoded JSON (add JWT signing in production)
- **RLS Policies** should be enabled on all Supabase tables in production

---

## Next Steps for Production

1. Replace SHA256 with bcrypt for passwords
2. Use HTTP-only cookies for token storage
3. Implement JWT signing for tokens
4. Add rate limiting to auth endpoints
5. Add email verification flow
6. Add password reset flow
7. Add 2FA support

---

**Questions?** Check the auth files:
- `/lib/auth.ts` - Auth utilities
- `/app/api/auth/login/route.ts` - Login endpoint
- `/app/api/auth/signup/route.ts` - Signup endpoint
- `/app/auth/login/page.tsx` - Login page
- `/app/auth/sign-up/page.tsx` - Signup page
