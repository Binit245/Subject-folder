const passport = require('passport');
const LocalStrategy = require('passport-local').Strategy;
const User = require('./models/user');

module.exports = function(passport) {
    // Serialize user
    passport.serializeUser(function(user, done) {
        done(null, user.id);
    });

    // Deserialize user
    passport.deserializeUser(function(id, done) {
        User.findById(id, function(err, user) {
            done(err, user);
        });
    });

    // Local Strategy for authentication
    passport.use(new LocalStrategy(
        function(username, password, done) {
            User.findOne({ username: username }, function(err, user) {
                if (err) return done(err);
                if (!user) {
                    return done(null, false, { message: 'No user found with that username.' });
                }
                
                // Use the authenticate method from passport-local-mongoose
                user.authenticate(password, function(err, user) {
                    if (err) return done(err);
                    if (!user) {
                        return done(null, false, { message: 'Invalid password.' });
                    }
                    return done(null, user);
                });
            });
        }
    ));
};