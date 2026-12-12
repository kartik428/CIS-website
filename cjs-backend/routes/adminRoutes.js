import express from 'express';
import { loginAdmin, changeAdminPassword, changeAdminEmail } from '../controllers/adminController.js';
import protect from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/login', loginAdmin);
router.patch('/change-password', protect, changeAdminPassword);
router.patch('/change-email', protect, changeAdminEmail);

// Protected route for testing
router.get('/profile', protect, (req, res) => {
    res.status(200).json({
        message: 'Admin profile fetched successfully',
        admin: req.admin
    });
});

export default router;