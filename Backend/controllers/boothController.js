const boothService = require('../services/boothService')

class boothController {

  static list(req, res) {
    boothService.list(req, res)
  }

  static addBooth(req, res) {
    boothService.addBooth(req, res)
  }

  static updateBooth(req, res) {
    boothService.updateBooth(req, res)
  }

  static deleteBooth(req, res) {
    boothService.deleteBooth(req, res)
  }

}

module.exports = boothController