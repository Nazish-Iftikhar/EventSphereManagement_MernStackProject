const userService = require('../services/userService')

class userController {

  static list(req, res) {
    userService.list(req, res)
  }

  static addUser(req, res) {
    userService.addUser(req, res)
  }

  static updateUser(req, res) {
    userService.updateUser(req, res)
  }

  static deleteUser(req, res) {
    userService.deleteUser(req, res)
  }

}

module.exports = userController