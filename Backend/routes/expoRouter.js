const express = require('express');
const expoController = require('../controllers/expoController');
const upload = require('../middleware/upload');

const expoRouter = express.Router();

// List all expos
expoRouter.get('/list', expoController.list);

// Add a new expo with optional floor plan image
expoRouter.post('/add', upload.single("floorPlanImage"), expoController.addExpo);

// Update expo by ID
expoRouter.put('/update/:id', upload.single("floorPlanImage"), expoController.updateExpo);

// Delete expo by ID
expoRouter.delete('/delete/:id', expoController.deleteExpo);

// Get attendees for a specific expo
expoRouter.get('/:expoId/attendees', expoController.getExpoAttendees);

module.exports = expoRouter;