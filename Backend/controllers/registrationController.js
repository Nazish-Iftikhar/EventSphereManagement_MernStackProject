const registrationService = require('../services/registrationService')

class registrationController {

  static list(req, res) {
    registrationService.list(req, res)
  }

  static addRegistration(req, res) {
    registrationService.addRegistration(req, res)
  }

  static deleteRegistration(req, res) {
    registrationService.deleteRegistration(req, res)
  }

  static getUserRegistrations(req, res) {
    registrationService.getRegistrationsByUser(req, res)
  }
    static getAttendeesByExpo(req, res) {
    registrationService.getAttendeesByExpo(req, res)
  }

}

module.exports = registrationController