const express = require('express')
const boothController = require('../controllers/boothController')

const boothRouter = express.Router()

boothRouter.get('/list', boothController.list)
boothRouter.post('/add', boothController.addBooth)
boothRouter.put('/update/:id', boothController.updateBooth)
boothRouter.delete('/delete/:id', boothController.deleteBooth)

module.exports = boothRouter