/**
 * Setup Verification Script
 * Run this with: node check-setup.js
 *
 * This script checks if your environment is properly configured
 */

const fs = require("fs");
const path = require("path");

console.log("\n🏥 Advanced Healthcare with AI - Setup Checker\n");
console.log("═".repeat(60));

let hasErrors = false;
let warnings = 0;

// Check 1: Node.js version
console.log("\n📦 Checking Node.js version...");
const nodeVersion = process.version;
const majorVersion = parseInt(nodeVersion.slice(1).split(".")[0]);

if (majorVersion >= 18) {
  console.log(`✅ Node.js version ${nodeVersion} (OK)`);
} else {
  console.log(`❌ Node.js version ${nodeVersion} (Need v18 or higher)`);
  hasErrors = true;
}

// Check 2: package.json
console.log("\n📋 Checking package.json...");
try {
  const packageJson = require("./package.json");
  console.log("✅ package.json found");

  const requiredDeps = [
    "react",
    "react-dom",
    "next",
    "mongoose",
    "bcryptjs",
    "jsonwebtoken",
    "@zegocloud/zego-uikit-prebuilt",
    "lucide-react",
  ];

  const allDeps = {
    ...packageJson.dependencies,
    ...packageJson.devDependencies,
  };
  const missingDeps = requiredDeps.filter((dep) => !allDeps[dep]);

  if (missingDeps.length === 0) {
    console.log(
      `✅ All required dependencies installed (${requiredDeps.length})`
    );
  } else {
    console.log(`❌ Missing dependencies: ${missingDeps.join(", ")}`);
    hasErrors = true;
  }
} catch (error) {
  console.log("❌ package.json not found or invalid");
  hasErrors = true;
}

// Check 3: node_modules
console.log("\n📚 Checking node_modules...");
if (fs.existsSync("./node_modules")) {
  console.log("✅ node_modules folder exists");
} else {
  console.log("❌ node_modules not found. Run: npm install");
  hasErrors = true;
}

// Check 4: .env.local
console.log("\n🔧 Checking environment configuration...");
if (fs.existsSync("./.env.local")) {
  console.log("✅ .env.local file exists");

  try {
    const envContent = fs.readFileSync("./.env.local", "utf8");
    const requiredVars = [
      "MONGODB_URI",
      "JWT_SECRET",
      "NEXT_PUBLIC_ZEGO_APP_ID",
      "NEXT_PUBLIC_ZEGO_SERVER_SECRET",
    ];

    const missingVars = requiredVars.filter((varName) => {
      const regex = new RegExp(`^${varName}=.+`, "m");
      return !regex.test(envContent);
    });

    if (missingVars.length === 0) {
      console.log("✅ All required environment variables are set");

      // Check if they have placeholder values
      if (
        envContent.includes("your-zego-app-id") ||
        envContent.includes("your-zego-server-secret") ||
        envContent.includes("change-this")
      ) {
        console.log(
          "⚠️  Warning: Some variables still have placeholder values"
        );
        warnings++;
      }
    } else {
      console.log(
        `⚠️  Missing environment variables: ${missingVars.join(", ")}`
      );
      warnings++;
    }
  } catch (error) {
    console.log("⚠️  Could not read .env.local file");
    warnings++;
  }
} else {
  console.log("❌ .env.local not found");
  console.log("   Create it from .env.example: cp .env.example .env.local");
  hasErrors = true;
}

// Check 5: Required directories
console.log("\n📁 Checking project structure...");
const requiredDirs = [
  "app",
  "app/api",
  "app/dashboard",
  "app/doctors",
  "app/login",
  "app/register",
  "app/results",
  "app/video-call",
  "components",
  "contexts",
  "lib",
  "models",
];

let allDirsExist = true;
requiredDirs.forEach((dir) => {
  if (!fs.existsSync(`./${dir}`)) {
    console.log(`❌ Missing directory: ${dir}`);
    allDirsExist = false;
    hasErrors = true;
  }
});

if (allDirsExist) {
  console.log(`✅ All required directories exist (${requiredDirs.length})`);
}

// Check 6: Key files
console.log("\n📄 Checking key files...");
const keyFiles = [
  "app/page.tsx",
  "app/layout.tsx",
  "components/Navbar.tsx",
  "contexts/AuthContext.tsx",
  "lib/mongodb.ts",
  "lib/auth.ts",
  "lib/diseasePredictor.ts",
  "models/User.ts",
  "models/Doctor.ts",
  "models/Symptom.ts",
];

let allFilesExist = true;
keyFiles.forEach((file) => {
  if (!fs.existsSync(`./${file}`)) {
    console.log(`❌ Missing file: ${file}`);
    allFilesExist = false;
    hasErrors = true;
  }
});

if (allFilesExist) {
  console.log(`✅ All key files exist (${keyFiles.length})`);
}

// Check 7: MongoDB connection (optional)
console.log("\n🗄️  MongoDB connection...");
console.log("ℹ️  Run the app to test MongoDB connection");

// Check 8: ZegoCloud setup
console.log("\n📹 ZegoCloud setup...");
console.log("ℹ️  Sign up at https://console.zegocloud.com/ for video calling");

// Final Summary
console.log("\n" + "═".repeat(60));
console.log("\n📊 SETUP SUMMARY\n");

if (hasErrors) {
  console.log("❌ Setup incomplete. Please fix the errors above.\n");
  process.exit(1);
} else if (warnings > 0) {
  console.log(
    `⚠️  Setup mostly complete, but you have ${warnings} warning(s).\n`
  );
  console.log("🔧 NEXT STEPS:");
  console.log("   1. Update placeholder values in .env.local");
  console.log("   2. Start MongoDB (if using locally)");
  console.log("   3. Run: npm run dev");
  console.log("   4. Visit: http://localhost:3000\n");
} else {
  console.log("✅ Setup looks good!\n");
  console.log("🚀 READY TO START:");
  console.log("   1. Make sure MongoDB is running");
  console.log("   2. Run: npm run dev");
  console.log("   3. Visit: http://localhost:3000");
  console.log("   4. Create an account and start using the app!\n");
}

console.log("═".repeat(60));
console.log("\n📚 For detailed help, see:");
console.log("   • QUICKSTART.txt - Quick start guide");
console.log("   • SETUP.md - Detailed setup instructions");
console.log("   • README.md - Full documentation\n");
