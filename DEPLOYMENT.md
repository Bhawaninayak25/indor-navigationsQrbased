# Deployment Guide

## 1. MongoDB Atlas

1. Create a free cluster at https://cloud.mongodb.com
2. Create a database user with read/write access
3. Whitelist `0.0.0.0/0` (or specific IPs) in Network Access
4. Copy the connection string — looks like:
   ```
   mongodb+srv://<user>:<password>@cluster0.xxxxx.mongodb.net/smart-indoor-navigator
   ```

---

## 2. Backend — Render

1. Push this repo to GitHub
2. Go to https://render.com → New → Web Service
3. Connect your GitHub repo, select the `backend` folder as root
4. Set build command: `npm install`
5. Set start command: `npm start`
6. Add environment variables:
   ```
   MONGO_URI=<your Atlas URI>
   JWT_SECRET=<a long random string>
   JWT_EXPIRES_IN=7d
   NODE_ENV=production
   CLIENT_URL=https://your-frontend.vercel.app
   PORT=10000
   ```
7. Deploy — note your service URL, e.g. `https://smart-nav-api.onrender.com`

### Create the first admin user (one-time)

```bash
curl -X POST https://smart-nav-api.onrender.com/api/auth/register \
  -H "Content-Type: application/json" \
  -H "x-admin-secret: <your JWT_SECRET>" \
  -d '{"username":"admin","email":"admin@example.com","password":"yourpassword","role":"admin"}'
```

---

## 3. Frontend — Vercel

1. Go to https://vercel.com → New Project → Import your GitHub repo
2. Set **Root Directory** to `frontend`
3. Add environment variable:
   ```
   REACT_APP_API_URL=https://smart-nav-api.onrender.com/api
   ```
4. Deploy — Vercel auto-detects Create React App

The `vercel.json` in the frontend folder handles SPA routing.

---

## 4. Local Development

```bash
# Terminal 1 — backend
cd backend
cp .env.example .env   # fill in MONGO_URI and JWT_SECRET
npm install
npm run dev            # runs on http://localhost:5000

# Terminal 2 — frontend
cd frontend
npm install
npm start              # runs on http://localhost:3000 (proxied to :5000)
```

The `"proxy": "http://localhost:5000"` in frontend/package.json handles API calls during development.
