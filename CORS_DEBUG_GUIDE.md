# Debugging CORS Issues on Vercel

## Step 1: Check Browser Console
Open your Vercel site and check the browser console (F12 → Console tab). Look for:

**CORS Errors:**
```
Access to fetch at 'https://nestjs-amparado-ace-1.onrender.com/auth/login' 
from origin 'https://your-app.vercel.app' has been blocked by CORS policy
```

**Network Errors:**
```
Failed to fetch
Network Error
```

## Step 2: Check Network Tab
1. Open Developer Tools (F12)
2. Go to Network tab
3. Try to login/signup
4. Look for failed requests (red entries)
5. Click on the failed request to see details

## Step 3: Verify CORS Configuration
Your NestJS backend needs to allow your Vercel domain. Check if your backend has:

```typescript
// In main.ts or app.module.ts
app.enableCors({
  origin: [
    'http://localhost:3000',
    'https://your-vercel-domain.vercel.app', // Your actual Vercel domain
  ],
  methods: 'GET,POST,PUT,DELETE,OPTIONS',
  allowedHeaders: 'Content-Type,Authorization',
});
```

## Step 4: Test API Directly
Test your API endpoint directly in browser:

1. Go to: `https://nestjs-amparado-ace-1.onrender.com/auth/login`
2. If you get a CORS error, the backend needs to be fixed
3. If you get a different error (like 404), the endpoint exists but CORS is blocking it

## Step 5: Quick Fix for Testing
If you want to quickly test if CORS is the issue, temporarily allow all origins in your backend:

```typescript
app.enableCors({
  origin: '*', // TEMPORARY: Allow all origins for testing
  methods: 'GET,POST,PUT,DELETE,OPTIONS',
  allowedHeaders: 'Content-Type,Authorization',
});
```

**⚠️ Warning:** Only use `origin: '*'` for testing. Always specify exact domains in production.

## Step 6: Get Your Vercel Domain
1. Go to [Vercel Dashboard](https://vercel.com/dashboard)
2. Find your project
3. Copy the domain from the project settings
4. Update your NestJS CORS configuration with this domain

## Most Common Fix
The most likely fix is adding your Vercel domain to your NestJS backend CORS configuration:

```typescript
// In your NestJS main.ts
app.enableCors({
  origin: [
    'http://localhost:3000',
    'https://your-actual-vercel-domain.vercel.app', // Add this line
  ],
  methods: 'GET,POST,PUT,DELETE,OPTIONS',
  allowedHeaders: 'Content-Type,Authorization',
});
```

After updating your backend, redeploy it and test again.