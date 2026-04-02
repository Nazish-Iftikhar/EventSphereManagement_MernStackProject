const express = require('express')
const contactController = require('../controllers/Contact2Controller')

const contactRouter = express.Router()

contactRouter.post('/submit', contactController.submitContact)
contactRouter.get('/list', contactController.listContacts)
contactRouter.get('/:id', contactController.getContact)
contactRouter.put('/update/:id', contactController.updateContact)
contactRouter.delete('/delete/:id', contactController.deleteContact)

module.exports = contactRouter