// const express = require('express')
// const sessionController = require('../controllers/sessionController')

// const sessionRouter = express.Router()

// sessionRouter.get('/list', sessionController.list)
// sessionRouter.post('/add', sessionController.addSession)
// sessionRouter.put('/update/:id', sessionController.updateSession)
// sessionRouter.delete('/delete/:id', sessionController.deleteSession)

// module.exports = sessionRouter

const express = require('express')
const sessionController = require('../controllers/sessionController')
const auth = require('../middleware/Authentication'); // Note the capital 'A'// Import your existing auth middleware

const sessionRouter = express.Router()

// Public routes (no auth required)
sessionRouter.get('/list', sessionController.list)

// Protected routes (require authentication)
sessionRouter.post('/register', auth.verifyToken.bind(auth), sessionController.registerForSession)
sessionRouter.delete('/unregister/:sessionId', auth.verifyToken.bind(auth), sessionController.unregisterFromSession)
sessionRouter.get('/my-registrations', auth.verifyToken.bind(auth), sessionController.getMyRegistrations)
sessionRouter.get('/check-registration/:sessionId', auth.verifyToken.bind(auth), sessionController.checkRegistration)

// Admin routes (you might want to add admin check here)
sessionRouter.post('/add', sessionController.addSession)
sessionRouter.put('/update/:id', sessionController.updateSession)
sessionRouter.delete('/delete/:id', sessionController.deleteSession)

module.exports = sessionRouter