const express = require('express')
const userController = require('../controllers/userController')

const userRouter = express.Router()

userRouter.get('/list', userController.list)
userRouter.post('/add', userController.addUser)
userRouter.put('/update/:id', userController.updateUser)
userRouter.delete('/delete/:id', userController.deleteUser)

module.exports = userRouter