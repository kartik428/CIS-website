import generateToken from '../utils/generateToken.js';

export const getPackage = (req, res) => {
    const token = generateToken(req.user.id);

    res.json({
        success: true,
        token,
        message: 'Package route is working!'
    });
};