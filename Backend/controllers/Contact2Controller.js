const contactService = require('../services/contact2Service')

class contactController {
  static submitContact(req, res) {
    contactService.submitContact(req, res)
  }

  static listContacts(req, res) {
    contactService.listContacts(req, res)
  }

  static getContact(req, res) {
    contactService.getContact(req, res)
  }

  static updateContact(req, res) {
    contactService.updateContact(req, res)
  }

  static deleteContact(req, res) {
    contactService.deleteContact(req, res)
  }
}

module.exports = contactController