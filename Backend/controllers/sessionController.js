const sessionService = require('../services/sessionService')

class sessionController {

  static list(req, res) {
    sessionService.list(req, res)
  }

  static addSession(req, res) {
    sessionService.addSession(req, res)
  }

  static updateSession(req, res) {
    sessionService.updateSession(req, res)
  }

  static deleteSession(req, res) {
    sessionService.deleteSession(req, res)
  }

  // ========== NEW METHODS ==========
  
  static registerForSession(req, res) {
    sessionService.registerForSession(req, res)
  }

  static unregisterFromSession(req, res) {
    sessionService.unregisterFromSession(req, res)
  }

  static getMyRegistrations(req, res) {
    sessionService.getMyRegistrations(req, res)
  }

  static checkRegistration(req, res) {
    sessionService.checkRegistration(req, res)
  }

}

module.exports = sessionController