# 🚀 Final Deployment Checklist

I have automated the code configuration. Here is the "Last Mile" you need to drive.

## 1. Backend (The Brain) - Deploy to Google Cloud
Since you already have Google Cloud set up for Vertex AI, this is the best path. It keeps your AI and Server in the same house (low latency) and has a generous **Free Tier**.

1.  **Open the Deploy Script**:
    *   Open `deploy_gcp.sh` in your editor.
2.  **Fill in the Blanks**:
    *   Replace `YOUR_PROJECT_ID_HERE` with your actual Google Cloud Project ID.
    *   Replace `YOUR_AGENT_ID` with your Vertex AI Agent ID.
    *   Replace `YOUR_STRIPE_KEY` and `YOUR_CLERK_KEY` with your live keys.
3.  **Run it**:
    *   Open your terminal.
    *   Run `chmod +x deploy_gcp.sh` (to make it executable).
    *   Run `./deploy_gcp.sh`.
4.  **Copy the URL**:
    *   Google Cloud will spit out a URL at the end (e.g., `https://humaniq-backend-xyz.a.run.app`).
    *   **Copy this URL**. You need it for Step 2.

## 2. Frontend (The Face) - Deploy to Vercel
We use **Vercel** for the fastest React hosting.

1.  Create an account at [vercel.com](https://vercel.com).
2.  Click **"Add New..."** -> **"Project"**.
3.  Import your GitHub repository.
4.  **Environment Variables**: Add these before clicking Deploy:
    *   `VITE_API_URL`: Paste the **Render Backend URL** from Step 1.
    *   `VITE_CLERK_PUBLISHABLE_KEY`: Your Clerk Public Key (starts with `pk_live_...`).
    *   `VITE_SHOW_WAITLIST`: Set to `false` to launch the full app, or `true` to keep waitlist mode.
5.  Click **"Deploy"**.

## 3. Domain (The Brand)
1.  In Vercel, go to **Settings** -> **Domains**.
2.  Add `humaniq.class` (or your chosen domain).
3.  Follow the DNS instructions to point your domain to Vercel.

## 4. Verify
1.  Go to your new domain.
2.  Log in.
3.  Send a message.
4.  Check the "Network" tab to ensure it's hitting your Render backend, not localhost.

**🎉 YOU ARE LIVE.**
