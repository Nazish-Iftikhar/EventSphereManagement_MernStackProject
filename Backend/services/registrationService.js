

const Registration = require('../models/Registration')
const User = require('../models/User')
const ExpoEvent = require('../models/ExpoEvent')

class registrationService {

  async list(req, res) {
    try {
      const registrations = await Registration.find()
        .populate('attendee')
        .populate('expo')

      res.status(200).json({
        message: "Registrations fetched successfully",
        data: registrations
      })
    } catch (error) {
      res.status(400).json({ message: error.message })
    }
  }

  async addRegistration(req, res) {
    try {
      console.log("=== BACKEND: Registration Request ===");
      console.log("Request Body:", req.body);
      
      const { attendee, expo, ticketId, ticketType, ticketPrice, ticketName } = req.body;

      // Validation 1: Check if both IDs are provided
      if (!attendee || !expo) {
        return res.status(400).json({ 
          message: "Attendee ID and Expo ID are required" 
        });
      }

      // Validation 2: Check if user exists and is attendee
      const user = await User.findById(attendee);
      if (!user) {
        return res.status(404).json({ 
          message: "User not found" 
        });
      }

      console.log("User found:", user.email, "Role:", user.role);

      // Validation 3: Check if user is attendee
      if (user.role !== "attendee") {
        return res.status(403).json({ 
          message: "Only attendees can register for expos" 
        });
      }

      // Validation 4: Check if expo exists
      const expoEvent = await ExpoEvent.findById(expo);
      if (!expoEvent) {
        return res.status(404).json({ 
          message: "Expo not found" 
        });
      }

      console.log("Expo found:", expoEvent.title);

      // Validation 5: Check if already registered
      const existingRegistration = await Registration.findOne({ 
        attendee: attendee, 
        expo: expo 
      });

      if (existingRegistration) {
        return res.status(400).json({ 
          message: "You have already registered for this expo" 
        });
      }

      // Create registration with all ticket fields
      const registration = await Registration.create({
        attendee: attendee,
        expo: expo,
        ticketId: ticketId,
        ticketType: ticketType || 'standard',
        ticketPrice: ticketPrice || 149,
        ticketName: ticketName || 'Standard Pass'
      });

      console.log("Registration created with ID:", registration._id);

      // Populate the registration with user and expo details
      const populatedRegistration = await Registration.findById(registration._id)
        .populate('attendee', 'name email role phone profileImage')
        .populate('expo');

      res.status(201).json({
        message: "Registration successful",
        data: populatedRegistration
      });

    } catch (error) {
      console.error("Registration Error:", error);
      res.status(400).json({ 
        message: error.message || "Registration failed" 
      });
    }
  }

  async deleteRegistration(req, res) {
    try {
      const { id } = req.params;

      const deletedRegistration = await Registration.findByIdAndDelete(id);

      if (!deletedRegistration) {
        return res.status(404).json({ message: "Registration not found" });
      }

      res.status(200).json({
        message: "Registration deleted successfully"
      });

    } catch (error) {
      console.error("Delete Error:", error);
      res.status(400).json({ message: error.message });
    }
  }

  // Get registrations by user
  async getRegistrationsByUser(req, res) {
    try {
      const { userId } = req.params;
      
      const registrations = await Registration.find({ attendee: userId })
        .populate('expo');

      res.status(200).json({
        message: "User registrations fetched successfully",
        data: registrations
      });

    } catch (error) {
      console.error("Error fetching user registrations:", error);
      res.status(400).json({ message: error.message });
    }
  }

  // Get attendees by expo (for exhibitors)
  async getAttendeesByExpo(req, res) {
    try {
      const { expoId } = req.params;
      
      console.log("Fetching attendees for expo:", expoId);

      // Validate expo exists
      const expoEvent = await ExpoEvent.findById(expoId);
      if (!expoEvent) {
        return res.status(404).json({ 
          success: false,
          message: "Expo not found" 
        });
      }

      // Find all registrations for this expo
      const registrations = await Registration.find({ expo: expoId })
        .populate({
          path: 'attendee',
          select: 'name email phone profileImage role'
        })
        .sort({ registeredAt: -1 });

      console.log(`Found ${registrations.length} registrations for expo ${expoId}`);

      // Format the response
      const attendees = registrations.map(reg => ({
        registrationId: reg._id,
        ticketId: reg.ticketId || 'N/A',
        ticketType: reg.ticketType,
        ticketPrice: reg.ticketPrice,
        ticketName: reg.ticketName,
        registeredAt: reg.registeredAt,
        attendee: {
          id: reg.attendee._id,
          name: reg.attendee.name || 'Anonymous',
          email: reg.attendee.email,
          phone: reg.attendee.phone || null,
          profileImage: reg.attendee.profileImage || null
        }
      }));

      res.status(200).json({
        success: true,
        message: "Attendees fetched successfully",
        data: {
          total: attendees.length,
          expoId,
          expoTitle: expoEvent.title,
          attendees
        }
      });

    } catch (error) {
      console.error("Error fetching attendees by expo:", error);
      res.status(500).json({ 
        success: false,
        message: error.message || "Failed to fetch attendees" 
      });
    }
  }
}

module.exports = new registrationService()