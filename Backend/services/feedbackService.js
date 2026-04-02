const Feedback = require('../models/Feedback')

class feedbackService {

  async list(req, res) {
    try {

      const feedbacks = await Feedback.find()
        .populate('user')
        .populate('expo')

      res.status(200).json({
        message: "Feedback fetched successfully",
        data: feedbacks
      })

    } catch (error) {
      res.status(400).json({ message: error.message })
    }
  }

  async addFeedback(req, res) {
    try {

      const feedback = await Feedback.create(req.body)

      res.status(201).json({
        message: "Feedback submitted successfully",
        data: feedback
      })

    } catch (error) {
      res.status(400).json({ message: error.message })
    }
  }
  
  async deleteFeedback(req, res) {
    try {
      const { id } = req.params
      
      // Fix: Use Feedback (capital F) not feedback (lowercase)
      const deleteFeedback = await Feedback.findByIdAndDelete(id)

      if (!deleteFeedback) {
        return res.status(404).json({ message: "Feedback not found" })
      }

      res.status(200).json({
        message: "Feedback deleted successfully",
        data: deleteFeedback
      })

    } catch (error) {
      res.status(400).json({ message: error.message })
    }
  }
}

module.exports = new feedbackService()