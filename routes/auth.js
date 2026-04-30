const express = require('express');
const router = express.Router();
const passport = require('passport');
const LocalStrategy = require('passport-local').Strategy;
const { User, userValidationSchema } = require('../models/user');

// Configure Passport Local Strategy
passport.use(new LocalStrategy(
    async function(username, password, done) {
        try {
            const user = await User.findOne({ username: username });
            if (!user) {
                return done(null, false, { message: 'No user found with that username.' });
            }
            
            const isMatch = await user.comparePassword(password);
            if (!isMatch) {
                return done(null, false, { message: 'Invalid password.' });
            }
            return done(null, user);
        } catch (err) {
            return done(err);
        }
    }
));

// Serialize user
passport.serializeUser(function(user, done) {
    done(null, user.id);
});

// Deserialize user
passport.deserializeUser(async function(id, done) {
    try {
        const user = await User.findById(id);
        done(null, user);
    } catch (err) {
        done(err);
    }
});

// Register - Show form
router.get('/register', function(req, res) {
    res.render('register');
});

// Register - Handle form submission
router.post('/register', async function(req, res) {
    const { username, password, favSubject, age, collegeYear, teacherName } = req.body;
    
    // Validate with Joi
    const { error } = userValidationSchema.validate({
        username,
        password,
        favSubject,
        age: parseInt(age),
        collegeYear,
        teacherName
    });
    
    if (error) {
        return res.render('register', { error: error.details[0].message });
    }
    
    // Check if user already exists
    const existingUser = await User.findOne({ username: username });
    if (existingUser) {
        return res.render('register', { error: 'Username already exists' });
    }
    
    // Create new user
    try {
        const newUser = new User({
            username: username,
            favSubject: favSubject,
            age: parseInt(age),
            collegeYear: collegeYear,
            teacherName: teacherName
        });
        
        // Hash password and save
        newUser.password = password; // Will be hashed in pre-save hook
        await newUser.save();
        
        // Authenticate and redirect
        req.login(newUser, function(err) {
            if (err) {
                return res.render('register', { error: err.message });
            }
            return res.redirect('/subject');
        });
    } catch (err) {
        return res.render('register', { error: err.message });
    }
});

// Login - Show form
router.get('/login', function(req, res) {
    res.render('login', { error: req.flash('error') });
});

// Login - Handle form submission
router.post('/login', 
    passport.authenticate('local', {
        successRedirect: '/subject',
        failureRedirect: '/login',
        failureFlash: true
    })
);

// Logout
router.get('/logout', function(req, res) {
    req.logout(function(err) {
        if (err) return next(err);
        res.redirect('/login');
    });
});

module.exports = router;