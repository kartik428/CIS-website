
import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';
import connectDB from '../config/db.js';
import Admin from '../models/adminModel.js';

dotenv.config();

const createAdmin = async () => {
    try {
        // Validate environment variables
        const { ADMIN_NAME, ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;

        if (!ADMIN_NAME || !ADMIN_EMAIL || !ADMIN_PASSWORD) {
            throw new Error('Admin environment variables are missing');
        }

        await connectDB();

        const email = ADMIN_EMAIL.toLowerCase().trim();

        const existingAdmin = await Admin.findOne({ email });

        if (existingAdmin) {
            console.log('Admin already exists');
            process.exit(0);
        }

        const hashedPassword = await bcrypt.hash(ADMIN_PASSWORD, 10);

        await Admin.create({
            name: ADMIN_NAME,
            email,
            password: hashedPassword,
            role: 'admin'
        });

        console.log('Admin created successfully');
        process.exit(0);

    } catch (error) {
        console.error('Error creating admin:', error.message);
        process.exit(1);
    }
};

createAdmin();
