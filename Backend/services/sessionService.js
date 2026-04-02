const Session = require('../models/Session')
const User = require('../models/User'); // Add this
const auth = require('../middleware/Authentication'); // Add this

class sessionService {

  async list(req, res) {
    try {

      const sessions = await Session.find().populate('expo')

      res.status(200).json({
        message: "Sessions fetched successfully",
        data: sessions
      })

    } catch (error) {
      res.status(400).json({ message: error.message })
    }
  }

  async addSession(req, res) {
    try {

      const session = await Session.create(req.body)

      res.status(201).json({
        message: "Session created successfully",
        data: session
      })

    } catch (error) {
      res.status(400).json({ message: error.message })
    }
  }

  async updateSession(req, res) {
    try {

      const { id } = req.params

      const updatedSession = await Session.findByIdAndUpdate(
        id,
        req.body,
        { new: true }
      )

      if (!updatedSession) {
        return res.status(404).json({ message: "Session not found" })
      }

      res.status(200).json({
        message: "Session updated successfully",
        data: updatedSession
      })

    } catch (error) {
      res.status(400).json({ message: error.message })
    }
  }

  async deleteSession(req, res) {
    try {

      const { id } = req.params

      const deletedSession = await Session.findByIdAndDelete(id)

      if (!deletedSession) {
        return res.status(404).json({ message: "Session not found" })
      }

      res.status(200).json({
        message: "Session deleted successfully"
      })

    } catch (error) {
      res.status(400).json({ message: error.message })
    }
  }



   // ========== NEW METHODS FOR SESSION REGISTRATION ==========

  async registerForSession(req, res) {
    try {
      const { sessionId } = req.body;
      const userId = req.user.id; // From auth middleware

      // Check if session exists
      const session = await Session.findById(sessionId).populate('expo');
      if (!session) {
        return res.status(404).json({ message: "Session not found" });
      }

      // Check if user exists and is an attendee
      const user = await User.findById(userId); // <-- THIS LINE IS IMPORTANT
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      if (user.role !== 'attendee') {
        return res.status(403).json({
          message: "Only attendees can register for sessions"
        });
      }

      // Check if already registered
      if (user.registeredSessions && user.registeredSessions.includes(sessionId)) {
        return res.status(400).json({
          message: "Already registered for this session"
        });
      }

      // Add session to user's registered sessions
      await User.findByIdAndUpdate(userId, {
        $addToSet: { registeredSessions: sessionId }
      });

      // Increment registered count in session
      await Session.findByIdAndUpdate(sessionId, {
        $inc: { registeredCount: 1 }
      });

      // SEND REGISTRATION EMAIL - NOW USING THE user VARIABLE WE DEFINED ABOVE
      try {
        // Import auth at the top of your file
        const auth = require('../middleware/Authentication');
        await auth.sendSessionEmail(user.email, user.name, session, 'register');
        console.log('Registration email sent successfully');
      } catch (emailError) {
        console.error('Failed to send registration email:', emailError);
        // Don't fail the registration if email fails
      }

      res.status(200).json({
        message: "Successfully registered for session",
        data: { sessionId }
      });

    } catch (error) {
      res.status(400).json({ message: error.message });
    }
  }

  async unregisterFromSession(req, res) {
    try {
      const { sessionId } = req.params;
      const userId = req.user.id;

      // Get session details before unregistering
      const session = await Session.findById(sessionId).populate('expo');
      if (!session) {
        return res.status(404).json({ message: "Session not found" });
      }

      // Get user details
      const user = await User.findById(userId); // <-- THIS LINE IS IMPORTANT
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      // Check if user is registered
      if (!user.registeredSessions || !user.registeredSessions.includes(sessionId)) {
        return res.status(400).json({
          message: "You are not registered for this session"
        });
      }

      // Remove session from user's registered sessions
      await User.findByIdAndUpdate(userId, {
        $pull: { registeredSessions: sessionId }
      });

      // Decrement registered count in session
      await Session.findByIdAndUpdate(sessionId, {
        $inc: { registeredCount: -1 }
      });

      // SEND UNREGISTRATION EMAIL
      try {
        const auth = require('../middleware/Authentication');
        await auth.sendSessionEmail(user.email, user.name, session, 'unregister');
        console.log('Unregistration email sent successfully');
      } catch (emailError) {
        console.error('Failed to send unregistration email:', emailError);
      }

      res.status(200).json({
        message: "Successfully unregistered from session"
      });

    } catch (error) {
      res.status(400).json({ message: error.message });
    }
  }

  async getMyRegistrations(req, res) {
    try {
      const userId = req.user.id;

      const user = await User.findById(userId)
        .populate({
          path: 'registeredSessions',
          populate: { path: 'expo' }
        });

      res.status(200).json({
        message: "Registrations fetched successfully",
        data: user.registeredSessions || []
      });

    } catch (error) {
      res.status(400).json({ message: error.message });
    }
  }

  async checkRegistration(req, res) {
    try {
      const { sessionId } = req.params;
      const userId = req.user.id;

      const user = await User.findById(userId);

      const isRegistered = user.registeredSessions &&
        user.registeredSessions.includes(sessionId);

      res.status(200).json({
        message: "Registration status fetched",
        data: {
          isRegistered,
          sessionId
        }
      });

    } catch (error) {
      res.status(400).json({ message: error.message });
    }
  }

}

module.exports = new sessionService()