var express = require('express');
var Session = require('../models/Session');
var router = express.Router();

// Make sure the user is logged in before editing or deleting workouts
function requireLogin(req, res, next) {
    if (req.isAuthenticated()) {
        return next();
    }

    res.redirect('/login');
}

// Display all workout sessions on the Sessions page
router.get('/', function (req, res, next) {
    Session.find()
        .sort({ date: -1 })
        .then(function (sessions) {
            res.render('sessions', {
                title: 'Sessions',
                sessions: sessions
            });
        })
        .catch(function (error) {
            next(error);
        });
});

// Display the Log a Session form
router.get('/new', function (req, res, next) {
    res.render('new-session', { title: 'Log a Session' });
});

// Display the edit form for an existing workout
router.get('/:id/edit', requireLogin, function (req, res, next) {
    Session.findById(req.params.id)
        .then(function (session) {

            if (!session) {
                return res.status(404).send('Workout session not found.');
            }

            res.render('edit-session', {
                title: 'Edit Session',
                session: session,
                formData: {
                    type: session.type,
                    date: session.date.toISOString().split('T')[0],
                    duration: session.duration,
                    intensity: session.intensity,
                    notes: session.notes || ''
                }
            });
        })
        .catch(function (error) {
            next(error);
        });
});

// Save the updated workout information
router.post('/:id/edit', requireLogin, function (req, res, next) {

    var type = req.body.type;
    var date = req.body.date;
    var duration = Number(req.body.duration);
    var intensity = req.body.intensity;
    var notes = req.body.notes;

    var formData = {
        type: type,
        date: date,
        duration: req.body.duration,
        intensity: intensity,
        notes: notes
    };

    Session.findById(req.params.id)
        .then(function (session) {

            if (!session) {
                return res.status(404).send('Workout session not found.');
            }

            // Check that required fields are filled in
            if (!type || !date || !req.body.duration || !intensity) {
                return res.render('edit-session', {
                    title: 'Edit Session',
                    session: session,
                    formData: formData,
                    error: 'Please fill in all required fields.'
                });
            }

            // Check that duration is a positive number
            if (isNaN(duration) || duration <= 0) {
                return res.render('edit-session', {
                    title: 'Edit Session',
                    session: session,
                    formData: formData,
                    error: 'Duration must be a number greater than zero.'
                });
            }

            // Check that the intensity is valid
            if (!['Low', 'Medium', 'High'].includes(intensity)) {
                return res.render('edit-session', {
                    title: 'Edit Session',
                    session: session,
                    formData: formData,
                    error: 'Please select a valid intensity.'
                });
            }

            // Check that the workout type is valid
            var validTypes = [
                'Cardio',
                'Running',
                'Weight Training',
                'Boxing',
                'Yoga',
                'Other'
            ];

            if (!validTypes.includes(type)) {
                return res.render('edit-session', {
                    title: 'Edit Session',
                    session: session,
                    formData: formData,
                    error: 'Please select a valid workout type.'
                });
            }

            // Check that the date is valid
            var workoutDate = new Date(date);

            if (isNaN(workoutDate.getTime())) {
                return res.render('edit-session', {
                    title: 'Edit Session',
                    session: session,
                    formData: formData,
                    error: 'Please enter a valid workout date.'
                });
            }

            // Update the workout
            session.type = type;
            session.date = workoutDate;
            session.duration = duration;
            session.intensity = intensity;
            session.notes = notes;

            return session.save();
        })
        .then(function (result) {
            if (result) {
                res.redirect('/sessions');
            }
        })
        .catch(function (error) {
            next(error);
        });
});

// Delete an existing workout
router.post('/:id/delete', requireLogin, function (req, res, next) {
    Session.findByIdAndDelete(req.params.id)
        .then(function (session) {

            if (!session) {
                return res.status(404).send('Workout session not found.');
            }

            res.redirect('/sessions');
        })
        .catch(function (error) {
            next(error);
        });
});

// Receive and validate the submitted workout information
router.post('/', function (req, res, next) {

    var type = req.body.type;
    var date = req.body.date;
    var duration = Number(req.body.duration);
    var intensity = req.body.intensity;
    var notes = req.body.notes;

    // Check that the required fields are filled in
    if (!type || !date || !req.body.duration || !intensity) {
        return res.render('new-session', {
            title: 'Log a Session',
            error: 'Please fill in all required fields.'
        });
    }

    // Check that duration is a positive number
    if (isNaN(duration) || duration <= 0) {
        return res.render('new-session', {
            title: 'Log a Session',
            error: 'Duration must be a number greater than zero.'
        });
    }

    // Check that the intensity is valid
    if (intensity !== 'Low' && intensity !== 'Medium' && intensity !== 'High') {
        return res.render('new-session', {
            title: 'Log a Session',
            error: 'Please select a valid intensity.'
        });
    }

    // Check that the workout type is valid
    var validTypes = ['Cardio', 'Running', 'Weight Training', 'Boxing', 'Yoga', 'Other'];

    if (!validTypes.includes(type)) {
        return res.render('new-session', {
            title: 'Log a Session',
            error: 'Please select a valid workout type.'
        });
    }

    // Check that a valid date was entered
    var workoutDate = new Date(date);

    if (isNaN(workoutDate.getTime())) {
        return res.render('new-session', {
            title: 'Log a Session',
            error: 'Please enter a valid workout date.'
        });
    }

    // Information is valid. Save the workout session to MongoDB.
    var newSession = new Session({
        type: type,
        date: workoutDate,
        duration: duration,
        intensity: intensity,
        notes: notes
    });

    newSession.save()
        .then(function () {
            res.render('new-session', {
                title: 'Log a Session',
                success: 'Workout successfully saved!'
            });
        })
        .catch(function (error) {
            next(error);
        });

});

module.exports = router;