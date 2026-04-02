const User = require('../models/User')

class userService {

  async list(req, res) {
    try {

      const users = await User.find()

      res.status(200).json({
        message: "Users fetched successfully",
        data: users
      })

    } catch (error) {
      res.status(400).json({ message: error.message })
    }
  }

  async addUser(req, res) {
    try {

      const user = await User.create(req.body)

      res.status(201).json({
        message: "User created successfully",
        data: user
      })

    } catch (error) {
      res.status(400).json({ message: error.message })
    }
  }

  async updateUser(req, res) {
    try {

      const { id } = req.params

      const updatedUser = await User.findByIdAndUpdate(
        id,
        req.body,
        { new: true, runValidators: true }
      )

      if (!updatedUser) {
        return res.status(404).json({ message: "User not found" })
      }

      res.status(200).json({
        message: "User updated successfully",
        data: updatedUser
      })

    } catch (error) {
      res.status(400).json({ message: error.message })
    }
  }

  async deleteUser(req, res) {
    try {

      const { id } = req.params

      const deletedUser = await User.findByIdAndDelete(id)

      if (!deletedUser) {
        return res.status(404).json({ message: "User not found" })
      }

      res.status(200).json({
        message: "User deleted successfully"
      })

    } catch (error) {
      res.status(400).json({ message: error.message })
    }
  }

}

module.exports = new userService()