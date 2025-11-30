const express = require('express');
const router = express.Router();
const Stripe = require('stripe');
const { ClerkExpressRequireAuth } = require('@clerk/clerk-sdk-node');

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
const CLIENT_URL = process.env.VITE_API_URL || 'http://localhost:5173'; // Frontend URL

// Create Checkout Session
router.post('/create-checkout-session', ClerkExpressRequireAuth(), async (req, res) => {
    const { priceId } = req.body;
    const { userId, email } = req.auth; // Clerk auth object

    try {
        const session = await stripe.checkout.sessions.create({
            mode: 'subscription',
            payment_method_types: ['card'],
            line_items: [
                {
                    price: priceId,
                    quantity: 1,
                },
            ],
            success_url: `${CLIENT_URL}/success?session_id={CHECKOUT_SESSION_ID}`,
            cancel_url: `${CLIENT_URL}/pricing`,
            customer_email: email, // Pre-fill email
            metadata: {
                userId: userId, // Link Stripe customer to Clerk user
            },
        });

        res.json({ url: session.url });
    } catch (error) {
        console.error('Stripe Checkout Error:', error);
        res.status(500).json({ error: 'Failed to create checkout session' });
    }
});

// Create Portal Session
router.post('/create-portal-session', ClerkExpressRequireAuth(), async (req, res) => {
    const { userId } = req.auth;

    // TODO: Retrieve Stripe Customer ID from your DB using userId
    // For now, we can't do this without the DB lookup.
    // Assuming we stored it in metadata or a 'users' collection.

    // Placeholder error until DB integration is fully complete for customer mapping
    res.status(501).json({ error: 'Portal not implemented yet (need customer ID mapping)' });

    /* 
    try {
        const session = await stripe.billingPortal.sessions.create({
            customer: customerId,
            return_url: `${CLIENT_URL}/settings`,
        });
        res.json({ url: session.url });
    } catch (error) {
        res.status(500).json({ error: 'Failed to create portal session' });
    }
    */
});

module.exports = router;
