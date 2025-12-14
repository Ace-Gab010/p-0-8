# CORS Configuration for NestJS Backend

## The Issue
Your Vercel deployment can't login/signup because your NestJS backend doesn't allow CORS requests from your Vercel domain.

## Solution: Configure CORS on Your NestJS Backend

### Step 1: Update Your NestJS Main File
In your NestJS backend, find the `main.ts` file and add CORS configuration:

```typescript
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  
  // Enable CORS for your Vercel domain
  app.enableCors({
    origin: [
      'http://localhost:3000', // For local development
      'https://your-app-name.vercel.app', // Replace with your actual Vercel domain
      'https://*.vercel.app', // Allow all Vercel subdomains
    ],
    methods: 'GET,POST,PUT,DELETE,OPTIONS',
    allowedHeaders: 'Content-Type,Authorization',
    credentials: true,
  });
  
  await app.listen(process.env.PORT || 3001);
}
bootstrap();
```

### Step 2: Get Your Vercel Domain
1. Go to your Vercel dashboard
2. Find your project
3. Copy the domain (usually `https://your-project-name.vercel.app`)

### Step 3: Update the CORS Configuration
Replace `https://your-app-name.vercel.app` with your actual Vercel domain in the code above.

### Step 4: Deploy Your Backend
After updating the CORS configuration, redeploy your NestJS backend to Render.

## Alternative: Allow All Origins (Development Only)
If you want to allow all origins (not recommended for production):

```typescript
app.enableCors({
  origin: '*', // Allow all origins (development only)
  methods: 'GET,POST,PUT,DELETE,OPTIONS',
  allowedHeaders: 'Content-Type,Authorization',
  credentials: true,
});
```

## Testing CORS
After configuring CORS on your backend:

1. Deploy the updated backend
2. Test login/signup on your Vercel site
3. Check browser console for any remaining CORS errors

## Environment Variables (Recommended)
You can also use environment variables for CORS origins:

```typescript
app.enableCors({
  origin: process.env.FRONTEND_URLS?.split(',') || ['http://localhost:3000'],
  methods: 'GET,POST,PUT,DELETE,OPTIONS',
  allowedHeaders: 'Content-Type,Authorization',
  credentials: true,
});
```

Then set `FRONTEND_URLS=http://localhost:3000,https://your-app-name.vercel.app` in your backend environment variables.

## Common CORS Errors to Look For
- `Access to fetch at 'https://nestjs-amparado-ace-1.onrender.com/auth/login' from origin 'https://your-app.vercel.app' has been blocked by CORS policy`
- `No 'Access-Control-Allow-Origin' header is present on the requested resource`

If you still see these errors after updating your backend, the CORS configuration needs to be fixed on the NestJS side.