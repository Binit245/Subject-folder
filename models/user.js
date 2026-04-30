const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const Joi = require('joi');

// Joi validation schema for User
const userValidationSchema = Joi.object({
    username: Joi.string().min(3).max(30).required(),
    password: Joi.string().min(6).required(),
    favSubject: Joi.string().required(),
    age: Joi.number().integer().min(1).max(150).required(),
    collegeYear: Joi.string().valid('1st YEAR', '2nd YEAR', '3rd YEAR', '4th YEAR').required(),
    teacherName: Joi.string().required()
});

// User Schema
const userSchema = new mongoose.Schema({
    username: {
        type: String,
        required: true,
        unique: true,
        minlength: 3,
        maxlength: 30
    },
    password: {
        type: String,
        required: true
    },
    favSubject: {
        type: String,
        required: true
    },
    age: {
        type: Number,
        required: true,
        min: 1,
        max: 150
    },
    collegeYear: {
        type: String,
        required: true,
        enum: ['1st YEAR', '2nd YEAR', '3rd YEAR', '4th YEAR']
    },
    teacherName: {
        type: String,
        required: true
    }
});

// Hash password before saving
userSchema.pre('save', async function(next) {
    if (!this.isModified('password')) return next();
    this.password = await bcrypt.hash(this.password, 10);
    next();
});

// Compare password method
userSchema.methods.comparePassword = async function(candidatePassword) {
    return await bcrypt.compare(candidatePassword, this.password);
};

// Static method to find by username
userSchema.statics.findByUsername = function(username) {
    return this.findOne({ username: username });
};

const User = mongoose.model('User', userSchema);

module.exports = {
    User,
    userValidationSchema
};