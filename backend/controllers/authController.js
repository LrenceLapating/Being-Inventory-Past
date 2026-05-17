const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const supabase = require('../utils/supabase');

// Login user
const login = async (req, res) => {
    try {
        const { username, password } = req.body;
        
        // Validate input
        if (!username || !password) {
            return res.status(400).json({
                error: 'Validation Error',
                message: 'Username and password are required'
            });
        }
        
        // Get user from database
        const { data: user, error } = await supabase
            .from('users')
            .select('*')
            .eq('username', username)
            .single();
        
        if (error || !user) {
            return res.status(401).json({
                error: 'Unauthorized',
                message: 'Invalid username or password'
            });
        }
        
        // Check if user is active
        if (!user.is_active) {
            return res.status(401).json({
                error: 'Unauthorized',
                message: 'User account is inactive'
            });
        }
        
        // Verify password
        const isPasswordValid = await bcrypt.compare(password, user.password_hash);
        
        if (!isPasswordValid) {
            return res.status(401).json({
                error: 'Unauthorized',
                message: 'Invalid username or password'
            });
        }
        
        // Generate JWT token
        const token = jwt.sign(
            { 
                userId: user.id,
                username: user.username,
                role: user.role
            },
            process.env.JWT_SECRET,
            { expiresIn: process.env.JWT_EXPIRY || '36500d' }
        );
        
        // Log login action
        await supabase
            .from('audit_logs')
            .insert({
                user_id: user.id,
                action: 'LOGIN',
                resource_type: 'auth',
                details: { username: user.username },
                ip_address: req.ip
            });
        
        // Return token and user info (without password)
        res.json({
            token,
            user: {
                id: user.id,
                username: user.username,
                full_name: user.full_name,
                role: user.role
            }
        });
        
    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({
            error: 'Internal Server Error',
            message: 'Login failed'
        });
    }
};

// Logout user
const logout = async (req, res) => {
    try {
        // Log logout action
        await supabase
            .from('audit_logs')
            .insert({
                user_id: req.user.id,
                action: 'LOGOUT',
                resource_type: 'auth',
                details: { username: req.user.username },
                ip_address: req.ip
            });
        
        res.json({ message: 'Logged out successfully' });
        
    } catch (error) {
        console.error('Logout error:', error);
        res.status(500).json({
            error: 'Internal Server Error',
            message: 'Logout failed'
        });
    }
};

// Get current user info
const me = async (req, res) => {
    try {
        res.json({
            user: {
                id: req.user.id,
                username: req.user.username,
                full_name: req.user.full_name,
                role: req.user.role
            }
        });
    } catch (error) {
        console.error('Get user error:', error);
        res.status(500).json({
            error: 'Internal Server Error',
            message: 'Failed to get user info'
        });
    }
};

module.exports = { login, logout, me };
