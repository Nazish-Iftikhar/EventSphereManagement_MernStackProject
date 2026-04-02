const contactService = require('../services/contactService')

class contactController {

  static list(req, res) {
    contactService.list(req, res)
  }

  static sendMessage(req, res) {
    contactService.sendMessage(req, res)
  }

  static getConversation(req, res) {
    contactService.getConversation(req, res)
  }

  static markAsRead(req, res) {
    contactService.markAsRead(req, res)
  }

  static deleteMessage(req, res) {
    contactService.deleteMessage(req, res)
  }

}

module.exports = contactController