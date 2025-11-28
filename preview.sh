#!/bin/bash

# HumanIQ Live Preview Script
# Uses localtunnel to expose the local server to the internet.

echo "🚀 Starting Live Preview..."

# Run localtunnel for port 5173 (Vite Frontend)
npx localtunnel --port 5173
