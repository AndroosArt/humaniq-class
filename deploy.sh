#!/bin/bash

# HumanIQ Deployment Script
# This script automates the deployment of the Backend to Cloud Run and Frontend to Firebase.

echo "🚀 Starting HumanIQ Deployment..."

# 1. Check Prerequisites
echo "\n🔍 Checking tools..."
if ! command -v gcloud &> /dev/null; then
    echo "❌ Error: 'gcloud' CLI is not installed or not in your PATH."
    echo "   Please install it: https://cloud.google.com/sdk/docs/install"
    exit 1
fi

if ! command -v firebase &> /dev/null; then
    echo "⚠️  'firebase' CLI not found. Installing via npm..."
    npm install -g firebase-tools
fi

# 2. Deploy Backend (Cloud Run)
echo "\n📦 Deploying Backend to Cloud Run..."
cd server
gcloud run deploy teacher-server \
  --source . \
  --region us-central1 \
  --allow-unauthenticated \
  --set-env-vars PROJECT_ID=teacher-vertex-core,LOCATION=us-central1,AGENT_ID=f669f76d-d122-49e3-9029-4fd2dcbe41c5

# Capture the Backend URL
BACKEND_URL=$(gcloud run services describe teacher-server --region us-central1 --format 'value(status.url)')
echo "✅ Backend deployed at: $BACKEND_URL"
cd ..

# 3. Update Frontend Configuration
echo "\n🔗 Linking Frontend to Backend..."
# Create a temporary .env.production file for the build
echo "VITE_API_URL=$BACKEND_URL" > .env.production

# 4. Build Frontend
echo "\n🏗️  Building Frontend..."
npm run build

# 5. Deploy Frontend (Firebase)
echo "\n🌍 Deploying Frontend to Firebase..."
firebase deploy --only hosting

echo "\n✨ Deployment Complete! ✨"
