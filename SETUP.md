# Advanced Healthcare with AI - Setup Guide

## Overview

This is a comprehensive AI-powered healthcare application that allows users to:

- Register and login with username, email, and password
- Enter symptoms and get AI-powered disease predictions
- View detailed disease information, descriptions, and precautions
- Find and consult with specialized doctors
- Conduct video calls with healthcare professionals

## Prerequisites

- Node.js (v18 or higher)
- MongoDB (local installation or MongoDB Atlas account)
- ZegoCloud account (for video calling feature)

## Installation Steps

### 1. Install Dependencies

```bash
npm install
```

### 2. Set Up MongoDB

#### Option A: Local MongoDB

1. Install MongoDB on your system
2. Start MongoDB service:

   ```bash
   # Windows
   net start MongoDB

   # Mac/Linux
   sudo systemctl start mongod
   ```

3. MongoDB will run on `mongodb://localhost:27017`

#### Option B: MongoDB Atlas (Cloud)

1. Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Create a free account and cluster
3. Click "Connect" → "Connect your application"
4. Copy the connection string
5. Replace `<password>` with your database user password

### 3. Set Up ZegoCloud (Video Calling)

1. Go to [ZegoCloud Console](https://console.zegocloud.com/)
2. Sign up for a free account
3. Create a new project
4. Copy your **AppID** and **ServerSecret**

### 4. Configure Environment Variables

1. Create a `.env.local` file in the `my-app` directory:

   ```bash
   cp .env.example .env.local
   ```

2. Edit `.env.local` with your actual credentials:
   ```env
   MONGODB_URI=your-mongodb-connection-string
   JWT_SECRET=your-secure-random-secret-key
   NEXT_PUBLIC_ZEGO_APP_ID=your-zego-app-id
   NEXT_PUBLIC_ZEGO_SERVER_SECRET=your-zego-server-secret
   ```

### 5. Seed Sample Doctors (Optional)

To populate the database with sample doctors, run:

```bash
# Start the development server first
npm run dev

# Then in another terminal, run:
curl -X POST http://localhost:3000/api/doctors
```

Or visit `http://localhost:3000/api/doctors` in your browser and it will automatically seed the database.

### 6. Start the Application

```bash
npm run dev
```

The application will be available at `http://localhost:3000`

## Application Flow

### 1. User Registration/Login

- Visit the homepage
- Click "Get Started Free" to register
- Or click "Sign In" if you already have an account
- Fill in username, email, and password
- Upon successful registration/login, you'll be redirected to the dashboard

### 2. Symptom Analysis

- On the dashboard, enter your symptoms:
  - Use the quick-select buttons for common symptoms
  - Or type custom symptoms and click "Add"
  - Enter body temperature (optional)
  - Enter how many days you've had symptoms
  - Add any additional notes (optional)
- Click "Analyze Symptoms with AI"
- View AI-powered disease predictions with confidence levels
- See detailed descriptions and recommended precautions

### 3. Consult Doctors

- Click "Consult a Doctor" from the results page
- Browse available doctors by specialization
- Use search and filters to find the right doctor
- View doctor profiles with ratings, experience, and availability
- Start a video call, phone call, or email consultation

### 4. Video Consultation

- Click "Start Video Call" on any doctor card
- Allow camera and microphone permissions
- Wait for the doctor to join
- Conduct your consultation with screen sharing capabilities

## Features

### AI Disease Prediction

- Pattern-matching algorithm based on symptoms
- Temperature-based analysis
- Confidence scoring system
- Support for 10+ common diseases:
  - Common Cold
  - Influenza (Flu)
  - COVID-19
  - Seasonal Allergies
  - Strep Throat
  - Bronchitis
  - Migraine
  - Gastroenteritis
  - Urinary Tract Infection
  - Sinusitis

### Doctor Management

- 8+ specialized doctors across various fields:
  - General Physician
  - Infectious Disease Specialist
  - ENT Specialist
  - Pulmonologist
  - Neurologist
  - Gastroenterologist
  - Allergist
  - Urologist
- Doctor ratings and reviews
- Availability tracking
- Multi-channel communication (video, phone, email)

### Security Features

- Password hashing with bcrypt
- JWT-based authentication
- Protected routes
- Secure database connections
- Environment-based configuration

## Technology Stack

### Frontend

- **Next.js 15** - React framework with App Router
- **React 19** - UI library
- **TypeScript** - Type safety
- **Tailwind CSS 4** - Styling
- **Lucide React** - Icons

### Backend

- **Next.js API Routes** - RESTful API
- **MongoDB** - Database
- **Mongoose** - ODM for MongoDB
- **bcryptjs** - Password hashing
- **jsonwebtoken** - Authentication tokens

### Third-Party Services

- **ZegoCloud** - Video calling infrastructure

## API Endpoints

### Authentication

- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login

### Symptoms & Analysis

- `POST /api/symptoms/analyze` - Analyze symptoms and predict disease

### Doctors

- `GET /api/doctors` - Get all doctors (with optional filters)
- `POST /api/doctors` - Seed sample doctors

## Database Models

### User

- username (unique)
- email (unique)
- password (hashed)
- timestamps

### Symptom

- userId (reference to User)
- symptoms (array of strings)
- temperature
- durationDays
- additionalNotes
- predictedDisease
- timestamps

### Doctor

- name
- specialization
- experience
- rating
- email
- phone
- availability
- imageUrl
- description

## Troubleshooting

### MongoDB Connection Issues

- Ensure MongoDB is running
- Check if connection string is correct
- For Atlas: Whitelist your IP address in Network Access

### Video Call Not Working

- Verify ZegoCloud credentials are correct
- Check if NEXT*PUBLIC* prefix is used (required for client-side access)
- Ensure camera/microphone permissions are granted

### Build Errors

- Clear `.next` folder: `rm -rf .next`
- Delete `node_modules` and reinstall: `rm -rf node_modules && npm install`
- Check Node.js version: `node -v` (should be v18+)

## Production Deployment

### Environment Variables

Make sure to set all environment variables in your hosting platform:

- MONGODB_URI
- JWT_SECRET (use a strong, randomly generated secret)
- NEXT_PUBLIC_ZEGO_APP_ID
- NEXT_PUBLIC_ZEGO_SERVER_SECRET
- GOOGLE_GEMINI_API_KEY (for AI-powered disease analysis)

### Build Command

```bash
npm run build
```

### Start Command

```bash
npm start
```

## Important Notes

### Medical Disclaimer

This application provides AI-powered suggestions for informational purposes only. It should **NOT** be used as a substitute for professional medical advice, diagnosis, or treatment. Always consult with qualified healthcare providers for medical concerns.

### Data Privacy

- User passwords are hashed and never stored in plain text
- All API routes are protected with JWT authentication
- Implement HTTPS in production for secure data transmission

## Support & Contact

For issues or questions, please refer to the project documentation or contact the development team.

## License

This project is for educational and demonstration purposes.
