const Contact = require('../models/Contact')

class contactService {

  async list(req, res) {
    try {

      const contacts = await Contact.find()
        .populate('sender', 'name email')
        .populate('receiver', 'name email')

      res.status(200).json({
        message: "Messages fetched successfully",
        data: contacts
      })

    } catch (error) {
      res.status(400).json({ message: error.message })
    }
  }

  async sendMessage(req, res) {
    try {

      const contact = await Contact.create(req.body)

      res.status(201).json({
        message: "Message sent successfully",
        data: contact
      })

    } catch (error) {
      res.status(400).json({ message: error.message })
    }
  }

  async getConversation(req, res) {
    try {

      const { user1, user2 } = req.params

      const messages = await Contact.find({
        $or: [
          { sender: user1, receiver: user2 },
          { sender: user2, receiver: user1 }
        ]
      }).sort({ createdAt: 1 })

      res.status(200).json({
        message: "Conversation fetched successfully",
        data: messages
      })

    } catch (error) {
      res.status(400).json({ message: error.message })
    }
  }

  async markAsRead(req, res) {
    try {

      const { id } = req.params

      const message = await Contact.findByIdAndUpdate(
        id,
        { read: true },
        { new: true }
      )

      if (!message) {
        return res.status(404).json({ message: "Message not found" })
      }

      res.status(200).json({
        message: "Message marked as read",
        data: message
      })

    } catch (error) {
      res.status(400).json({ message: error.message })
    }
  }

  async deleteMessage(req, res) {
    try {

      const { id } = req.params

      const deleted = await Contact.findByIdAndDelete(id)

      if (!deleted) {
        return res.status(404).json({ message: "Message not found" })
      }

      res.status(200).json({
        message: "Message deleted successfully"
      })

    } catch (error) {
      res.status(400).json({ message: error.message })
    }
  }

}

module.exports = new contactService()