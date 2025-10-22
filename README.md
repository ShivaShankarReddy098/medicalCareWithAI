# 🏥 Advanced Healthcare with AI

A comprehensive AI-powered healthcare platform that enables users to get disease predictions based on symptoms, consult with specialized doctors, and conduct video consultations - all in one place.

![Next.js](https://img.shields.io/badge/Next.js-15.5-black)
![React](https://img.shields.io/badge/React-19.1-blue)
![TypeScript](https://img.shields.io/badge/TypeScript-5.x-blue)
![MongoDB](https://img.shields.io/badge/MongoDB-Latest-green)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-4.x-38bdf8)

## ✨ Features

### 🤖 AI-Powered Disease Prediction

- Intelligent symptom analysis using machine learning algorithms
- Temperature-based diagnostics
- Confidence scoring for predictions
- Support for 10+ common diseases with detailed information

### 👨‍⚕️ Doctor Consultation System

- Browse 8+ specialized doctors across various medical fields
- Filter by specialization and search by name
- View detailed doctor profiles with ratings and experience
- Multiple communication channels: Video, Phone, and Email

### 📹 Video Consultation

- Real-time video calling with healthcare professionals
- Built-in screen sharing capabilities
- High-quality audio/video powered by ZegoCloud
- Secure and HIPAA-compliant communication

### 🔐 Secure Authentication

- User registration with username, email, and password
- Secure password hashing with bcrypt
- JWT-based authentication
- Protected routes and API endpoints

### 🎨 Modern UI/UX

- Beautiful gradient designs
- Fully responsive for all devices
- Smooth animations and transitions
- Intuitive user interface

## 🚀 Quick Start

### Prerequisites

- Node.js 18+ installed
- MongoDB (local or Atlas)
- ZegoCloud account for video calling

### Installation

1. **Clone and navigate to the project:**

   ```bash
   cd my-app
   ```

2. **Install dependencies:**

   ```bash
   npm install
   ```

3. **Set up environment variables:**

   Create a `.env.local` file in the root directory:

   ```env
   MONGODB_URI=mongodb://localhost:27017/advanced-healthcare
   JWT_SECRET=your-super-secret-jwt-key-change-in-production
   NEXT_PUBLIC_ZEGO_APP_ID=your-zego-app-id
   NEXT_PUBLIC_ZEGO_SERVER_SECRET=your-zego-server-secret
   ```

4. **Start MongoDB:**

   ```bash
   # Windows
   net start MongoDB

   # Mac/Linux
   sudo systemctl start mongod
   ```

5. **Run the development server:**

   ```bash
   npm run dev
   ```

6. **Open your browser:**
   Navigate to [http://localhost:3000](http://localhost:3000)

7. **Seed sample doctors (Optional):**
   Visit [http://localhost:3000/api/doctors](http://localhost:3000/api/doctors) or use:
   ```bash
   curl -X POST http://localhost:3000/api/doctors
   ```

## 📖 Detailed Setup Guide

For detailed setup instructions, troubleshooting, and configuration options, please see [SETUP.md](./SETUP.md)

## 🏗️ Project Structure

```
my-app/
├── app/                      # Next.js App Router
│   ├── api/                 # API Routes
│   │   ├── auth/           # Authentication endpoints
│   │   ├── symptoms/       # Symptom analysis endpoints
│   │   └── doctors/        # Doctor management endpoints
│   ├── dashboard/          # User dashboard page
│   ├── doctors/            # Doctors listing page
│   ├── login/              # Login page
│   ├── register/           # Registration page
│   ├── results/            # Analysis results page
│   ├── video-call/         # Video consultation page
│   ├── layout.tsx          # Root layout
│   ├── page.tsx            # Landing page
│   └── globals.css         # Global styles
├── components/              # Reusable React components
│   ├── Navbar.tsx          # Navigation bar
│   └── ProtectedRoute.tsx  # Route protection wrapper
├── contexts/                # React Context providers
│   └── AuthContext.tsx     # Authentication context
├── lib/                     # Utility libraries
│   ├── auth.ts             # Authentication helpers
│   ├── diseasePredictor.ts # ML disease prediction logic
│   └── mongodb.ts          # Database connection
├── models/                  # MongoDB/Mongoose models
│   ├── User.ts             # User model
│   ├── Doctor.ts           # Doctor model
│   └── Symptom.ts          # Symptom record model
└── public/                  # Static assets
```

## 🔧 Technology Stack

### Frontend

- **Next.js 15** - React framework with App Router
- **React 19** - UI library
- **TypeScript** - Type safety
- **Tailwind CSS 4** - Utility-first CSS
- **Lucide React** - Beautiful icons

### Backend

- **Next.js API Routes** - Serverless API
- **MongoDB** - NoSQL database
- **Mongoose** - MongoDB ODM
- **bcryptjs** - Password hashing
- **jsonwebtoken** - JWT authentication

### Third-Party Services

- **ZegoCloud** - Video calling infrastructure

## 📱 Application Flow

1. **Registration/Login** → User creates account or signs in
2. **Dashboard** → Enter symptoms with details (temperature, duration, notes)
3. **AI Analysis** → Get disease predictions with confidence scores
4. **Results** → View detailed descriptions, precautions, and common symptoms
5. **Doctors** → Browse and filter doctors by specialization
6. **Consultation** → Start video call, phone call, or email consultation

## 🎯 Key Features Breakdown

### Symptom Input

- Quick-select buttons for common symptoms
- Custom symptom entry
- Temperature tracking (°F)
- Duration tracking (days)
- Additional notes field

### Disease Prediction Engine

Analyzes symptoms to predict:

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

### Doctor Profiles Include

- Name and specialization
- Years of experience
- Patient ratings (out of 5)
- Availability schedule
- Contact information
- Professional description

## 🔒 Security Features

- **Password Security**: Passwords are hashed using bcrypt with salt rounds
- **JWT Authentication**: Secure token-based authentication with 7-day expiry
- **Protected Routes**: All sensitive pages require authentication
- **API Security**: All API endpoints validate JWT tokens
- **Environment Variables**: Sensitive data stored in environment variables

## 🌐 API Endpoints

### Authentication

- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user

### Symptoms

- `POST /api/symptoms/analyze` - Analyze symptoms and predict disease (requires auth)

### Doctors

- `GET /api/doctors` - Get all doctors with optional filters (requires auth)
- `POST /api/doctors` - Seed sample doctors

## 📊 Database Models

### User Schema

```typescript
{
  username: string (unique, min: 3 chars)
  email: string (unique, valid email)
  password: string (hashed, min: 6 chars)
  timestamps: true
}
```

### Doctor Schema

```typescript
{
  name: string
  specialization: string
  experience: number (years)
  rating: number (0-5)
  email: string
  phone: string
  availability: string[] (days)
  imageUrl: string
  description: string
}
```

### Symptom Schema

```typescript
{
  userId: string (ref: User)
  symptoms: string[]
  temperature: number (optional)
  durationDays: number
  additionalNotes: string (optional)
  predictedDisease: string
  timestamps: true
}
```

## 🎨 UI Components

- **Landing Page**: Hero section, features, how it works, CTA
- **Auth Pages**: Clean forms with validation and error handling
- **Dashboard**: Comprehensive symptom input with quick-select options
- **Results**: Detailed disease information with confidence scores
- **Doctors**: Grid layout with search and filter capabilities
- **Video Call**: Full-screen video interface with controls

## 🚨 Important Disclaimer

⚠️ **Medical Disclaimer**: This application provides AI-powered suggestions for informational purposes only. It should **NOT** be used as a substitute for professional medical advice, diagnosis, or treatment. Always seek the advice of your physician or other qualified health provider with any questions you may have regarding a medical condition.

## 🛠️ Development

### Run Development Server

```bash
npm run dev
```

### Build for Production

```bash
npm run build
```

### Start Production Server

```bash
npm start
```

### Lint Code

```bash
npm run lint
```

## 📝 Configuration Steps

1. **MongoDB Setup**:

   - Local: Install and start MongoDB
   - Cloud: Create MongoDB Atlas cluster

2. **ZegoCloud Setup**:

   - Sign up at [console.zegocloud.com](https://console.zegocloud.com/)
   - Create a project
   - Copy AppID and ServerSecret

3. **Environment Variables**:
   - Copy `.env.example` to `.env.local`
   - Fill in your actual credentials

## 🤝 Contributing

This is a demonstration project. Feel free to fork and modify for your own use.

## 📄 License

This project is for educational and demonstration purposes.

## 🙏 Acknowledgments

- Next.js team for the amazing framework
- ZegoCloud for video calling infrastructure
- MongoDB for the database solution
- Lucide for beautiful icons
- Tailwind CSS for styling utilities

---

Built with ❤️ using Next.js, React, and AI
