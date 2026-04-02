const exhibitorService = require('../services/exhibitorService')

class exhibitorController {

  static list(req, res) {
    exhibitorService.list(req, res)
  }

  static addExhibitor(req, res) {
    exhibitorService.addExhibitor(req, res)
  }

  static updateExhibitor(req, res) {
    exhibitorService.updateExhibitor(req, res)
  }

  static deleteExhibitor(req, res) {
    exhibitorService.deleteExhibitor(req, res)
  }

}

module.exports = exhibitorController