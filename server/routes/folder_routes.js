const express = require('express');
const router = express.Router();
const { ClerkExpressRequireAuth } = require('@clerk/clerk-sdk-node');
const admin = require('firebase-admin');

const db = admin.firestore();

// GET /api/folders - Get all folders for the user
router.get('/', ClerkExpressRequireAuth(), async (req, res) => {
    const { userId } = req.auth;

    try {
        const snapshot = await db.collection('users').doc(userId).collection('folders').get();
        const folders = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        res.json(folders);
    } catch (error) {
        console.error('Error fetching folders:', error);
        res.status(500).json({ error: 'Failed to fetch folders' });
    }
});

// POST /api/folders - Create a new folder
router.post('/', ClerkExpressRequireAuth(), async (req, res) => {
    const { userId } = req.auth;
    const { name, icon } = req.body;

    if (!name) return res.status(400).json({ error: 'Folder name is required' });

    try {
        const newFolder = {
            name,
            icon: icon || 'Folder', // Default icon name
            count: 0,
            createdAt: admin.firestore.FieldValue.serverTimestamp()
        };

        const docRef = await db.collection('users').doc(userId).collection('folders').add(newFolder);
        res.status(201).json({ id: docRef.id, ...newFolder });
    } catch (error) {
        console.error('Error creating folder:', error);
        res.status(500).json({ error: 'Failed to create folder' });
    }
});

// POST /api/folders/:folderId/items - Save an item (lesson, grade, etc) to a folder
router.post('/:folderId/items', ClerkExpressRequireAuth(), async (req, res) => {
    const { userId } = req.auth;
    const { folderId } = req.params;
    const { type, content, title } = req.body;

    if (!content || !title) return res.status(400).json({ error: 'Content and title are required' });

    try {
        const newItem = {
            type: type || 'generic', // 'lesson', 'essay', 'note'
            title,
            content,
            createdAt: admin.firestore.FieldValue.serverTimestamp()
        };

        const docRef = await db.collection('users').doc(userId).collection('folders').doc(folderId).collection('items').add(newItem);

        // Update folder count (optional, but good for UI)
        await db.collection('users').doc(userId).collection('folders').doc(folderId).update({
            count: admin.firestore.FieldValue.increment(1)
        });

        res.status(201).json({ id: docRef.id, ...newItem });
    } catch (error) {
        console.error('Error saving item to folder:', error);
        res.status(500).json({ error: 'Failed to save item' });
    }
});

module.exports = router;
