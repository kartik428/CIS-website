import express from 'express';
import dotenv from 'dotenv';
import packageRoutes from './routes/packageRoutes.js';
import connectDB from './config/db.js';
import adminRoutes from './routes/adminRoutes.js';
import categoryRoutes from './routes/categoryRoutes.js';
import subcategoryRoutes from './routes/subcategoryRoutes.js';
import productRoutes from './routes/productRoutes.js';
import brandRoutes from './routes/brandsRoute.js';
import bookingRoutes from './routes/bookingRoutes.js';
import enquiryRoutes from './routes/enquiryRoutes.js';
import userAuthRoutes from './routes/userAuthRoutes.js';
import cors from 'cors';

dotenv.config();

const app = express();


app.use(cors({
    origin: [
        'http://localhost:5001',
        'http://localhost:5173',
        'http://localhost:5174',

        // Production frontend
        'https://cjs-frontend.vercel.app/',

        // Production admin panel (add after deployment)
        'https://YOUR-ADMIN.vercel.app'
    ],
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization']
}));



app.use(express.json());

app.use('/api/admin', adminRoutes);
app.use("/api/user-auth", userAuthRoutes);
app.use('/api/packages', packageRoutes);
app.use("/api/categories", categoryRoutes);
app.use("/api/subcategories", subcategoryRoutes);
app.use("/api/products", productRoutes);
app.use("/api/brands", brandRoutes);
app.use("/api/bookings", bookingRoutes);
app.use("/api/enquiries", enquiryRoutes);

const PORT = process.env.PORT || 5000;

const startServer = async () => {
    try {
        await connectDB();

        app.listen(PORT, () => {
            console.log(
                `Server running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`
            );
        });
    } catch (error) {
        console.error('Server startup failed:', error.message);
        process.exit(1);
    }
};

startServer();