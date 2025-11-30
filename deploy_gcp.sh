#!/bin/bash

# HumanIQ Class - Google Cloud Deploy Script

# 1. Set Variables
PROJECT_ID="YOUR_PROJECT_ID_HERE" # <--- REPLACE THIS
REGION="us-central1"
SERVICE_NAME="humaniq-backend"

echo "🚀 Deploying to Google Cloud Run..."

# 2. Enable Services (Just in case)
gcloud services enable run.googleapis.com \
    cloudbuild.googleapis.com \
    artifactregistry.googleapis.com \
    --project $PROJECT_ID

# 3. Deploy
gcloud run deploy $SERVICE_NAME \
    --source ./server \
    --platform managed \
    --region $REGION \
    --project $PROJECT_ID \
    --allow-unauthenticated \
    --set-env-vars PROJECT_ID=$PROJECT_ID,LOCATION=$REGION \
    --set-env-vars AGENT_ID="YOUR_AGENT_ID" \
    --set-env-vars STRIPE_SECRET_KEY="YOUR_STRIPE_KEY" \
    --set-env-vars CLERK_SECRET_KEY="YOUR_CLERK_KEY"

echo "✅ Deployment Complete!"
