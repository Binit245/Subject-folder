require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const session = require('express-session');
const passport = require('passport');
const methodOverride = require('method-override');
const path = require('path');
const flash = require('connect-flash');

// Import routes
const authRoutes = require('./routes/auth');
const subjectRoutes = require('./routes/subjects');

// Initialize Express
const app = express();

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/subjectDB')
    .then(() => console.log('MongoDB connected'))
    .catch(err => console.log(err));

// View Engine
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Middleware
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Method Override
app.use(methodOverride('_method'));

// Session Configuration
app.use(session({
    secret: process.env.SESSION_SECRET || 'secretkey',
    resave: false,
    saveUninitialized: false
}));

// Flash middleware - must be after session
app.use(flash());

// Passport Configuration
app.use(passport.initialize());
app.use(passport.session());

// Global variables for views - must be after passport
app.use(function(req, res, next) {
    res.locals.currentUser = req.user;
    res.locals.success = req.flash('success');
    res.locals.error = req.flash('error');
    next();
});

// Routes
app.use('/', authRoutes);
app.use('/subject', subjectRoutes);

// Home route - redirect to login or subjects
app.get('/', function(req, res) {
    if (req.isAuthenticated()) {
        res.redirect('/subject');
    } else {
        res.redirect('/login');
    }
});

// Error handling middleware
app.use(function(err, req, res, next) {
    console.error('Error:', err.message);
    console.error('Stack:', err.stack);
    res.status(500).send('Error: ' + err.message);
});

// Start server
const PORT = process.env.PORT || 3000;
app.listen(PORT, function() {
    console.log(`Server running on port ${PORT}`);
});