const express = require('express')
const registrationController = require('../controllers/registrationController')

const registrationRouter = express.Router()

registrationRouter.get('/list', registrationController.list)
registrationRouter.post('/add', registrationController.addRegistration)
registrationRouter.delete('/delete/:id', registrationController.deleteRegistration)
registrationRouter.get('/user/:userId', registrationController.getUserRegistrations)
registrationRouter.get('/expo/:expoId/attendees', registrationController.getAttendeesByExpo)

module.exports = registrationRouter