const mongoose = require('mongoose');
const Joi = require('joi');

// Joi validation schema for Subject
const subjectValidationSchema = Joi.object({
    subjectName: Joi.string().trim().required(),
    price: Joi.number().required(),
    image: Joi.string().required(),
    units: Joi.string().required(),
    teacherName: Joi.string().required()
});

// Subject Schema
const subjectSchema = new mongoose.Schema({
    subjectName: {
        type: String,
        required: true,
        trim: true
    },
    price: {
        type: Number,
        required: true
    },
    image: {
        type: String,
        required: true
    },
    units: {
        type: String,
        required: true
    },
    teacherName: {
        type: String,
        required: true
    }
}, {
    timestamps: true
});

const Subject = mongoose.model('Subject', subjectSchema);

module.exports = {
    Subject,
    subjectValidationSchema
};