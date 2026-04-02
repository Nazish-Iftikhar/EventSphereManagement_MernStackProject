const feedbackService = require('../services/feedbackService')

class feedbackController {

  static list(req, res) {
    feedbackService.list(req, res)
  }

  static addFeedback(req, res) {
    feedbackService.addFeedback(req, res)
  }
   static deleteFeedback(req, res) {
    feedbackService.deleteFeedback(req, res)
  }

}

module.exports = feedbackController