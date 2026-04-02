const express = require('express')
const contactController = require('../controllers/contactController')

const contactRouter = express.Router()

contactRouter.get('/list', contactController.list)

contactRouter.post('/send', contactController.sendMessage)

contactRouter.get('/conversation/:user1/:user2', contactController.getConversation)

contactRouter.put('/read/:id', contactController.markAsRead)

contactRouter.delete('/delete/:id', contactController.deleteMessage)

module.exports = contactRouter