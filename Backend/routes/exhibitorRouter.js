const express = require('express')
const exhibitorController = require('../controllers/exhibitorController')

const exhibitorRouter = express.Router()

exhibitorRouter.get('/list', exhibitorController.list)
exhibitorRouter.post('/add', exhibitorController.addExhibitor)
exhibitorRouter.put('/update/:id', exhibitorController.updateExhibitor)
exhibitorRouter.delete('/delete/:id', exhibitorController.deleteExhibitor)

module.exports = exhibitorRouter