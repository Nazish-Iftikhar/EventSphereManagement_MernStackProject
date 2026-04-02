const express = require('express')
const feedbackController = require('../controllers/feedbackController')

const feedbackRouter = express.Router()

feedbackRouter.get('/list', feedbackController.list)
feedbackRouter.post('/add', feedbackController.addFeedback)
feedbackRouter.delete('/:id', feedbackController.deleteFeedback)
module.exports = feedbackRouter