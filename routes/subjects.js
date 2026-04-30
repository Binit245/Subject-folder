const express = require('express');
const router = express.Router();
const { Subject, subjectValidationSchema } = require('../models/subject');
const methodOverride = require('method-override');


function isLoggedIn(req, res, next) {
    if (req.isAuthenticated()) {
        return next();
    }
    res.redirect('/login');
}


function isLoggedOut(req, res, next) {
    if (!req.isAuthenticated()) {
        return next();
    }
    res.redirect('/subject');
}


router.get('/', isLoggedIn, async function(req, res) {
    try {
        const subjects = await Subject.find({});
        res.render('subjects/index', { subjects: subjects, user: req.user });
    } catch (err) {
        console.log(err);
        res.redirect('/');
    }
});

router.get('/:id/edit', isLoggedIn, async function(req, res) {
    try {
        const subject = await Subject.findById(req.params.id);
        if (!subject) {
            return res.redirect('/subject');
        }
        res.render('subjects/edit', { subject: subject, user: req.user });
    } catch (err) {
        console.log(err);
        res.redirect('/subject');
    }
});


router.put('/:id', isLoggedIn, async function(req, res) {
    const { price, image, units, teacherName } = req.body;
    
    
    const { error } = subjectValidationSchema.validate({
        subjectName: 'dummy', // Required but won't be used
        price: parseFloat(price),
        image: image,
        units: units,
        teacherName: teacherName
    });
    
    if (error) {
        return res.render('subjects/edit', { 
            subject: { _id: req.params.id, subjectName: req.body.subjectName, price, image, units, teacherName },
            error: error.details[0].message,
            user: req.user
        });
    }
    
    try {
        await Subject.findByIdAndUpdate(req.params.id, {
            price: parseFloat(price),
            image: image,
            units: units,
            teacherName: teacherName
        });
        res.redirect('/subject');
    } catch (err) {
        console.log(err);
        res.redirect('/subject');
    }
});

module.exports = router;