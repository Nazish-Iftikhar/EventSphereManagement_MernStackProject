const expoService = require('../services/expoService');

class expoController {

  static list(req, res) {
    expoService.list(req, res);
  }

  static addExpo(req, res) {
    expoService.addExpo(req, res);
  }

  static updateExpo(req, res) {
    expoService.updateExpo(req, res);
  }

  static deleteExpo(req, res) {
    expoService.deleteExpo(req, res);
  }

  static getExpoAttendees(req, res) {
    expoService.getExpoAttendees(req, res);
  }
}

module.exports = expoController;