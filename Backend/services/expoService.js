const ExpoEvent = require('../models/ExpoEvent');
const Registration = require('../models/Registration');

class expoService {

  // List all expos
  async list(req, res) {
    try {
      const expos = await ExpoEvent.find(); // Removed populate

      res.status(200).json({
        message: "Expo events fetched successfully",
        data: expos
      });
    } catch (error) {
      res.status(400).json({ message: error.message });
    }
  }

  // Add new expo
  async addExpo(req, res) {
    try {
      if (req.file) {
        req.body.floorPlanImage = req.file.filename;
      }

      const expo = await ExpoEvent.create(req.body);

      res.status(201).json({
        message: "Expo created successfully",
        data: expo
      });
    } catch (error) {
      res.status(400).json({ message: error.message });
    }
  }

  // Update existing expo
  async updateExpo(req, res) {
    try {
      const { id } = req.params;

      if (req.file) {
        req.body.floorPlanImage = req.file.filename;
      }

      const updatedExpo = await ExpoEvent.findByIdAndUpdate(
        id,
        req.body,
        { new: true, runValidators: true }
      );

      if (!updatedExpo) {
        return res.status(404).json({ message: "Expo not found" });
      }

      res.status(200).json({
        message: "Expo updated successfully",
        data: updatedExpo
      });
    } catch (error) {
      res.status(400).json({ message: error.message });
    }
  }

  // Delete an expo
  async deleteExpo(req, res) {
    try {
      const { id } = req.params;

      const deletedExpo = await ExpoEvent.findByIdAndDelete(id);

      if (!deletedExpo) {
        return res.status(404).json({ message: "Expo not found" });
      }

      res.status(200).json({ message: "Expo deleted successfully" });
    } catch (error) {
      res.status(400).json({ message: error.message });
    }
  }

  // Get attendees of an expo
  async getExpoAttendees(req, res) {
    try {
      const { expoId } = req.params;

      const attendees = await Registration.find({ expo: expoId })
        .populate('attendee', 'name email phone');

      res.status(200).json({
        message: "Expo attendees fetched successfully",
        data: attendees
      });
    } catch (error) {
      res.status(400).json({ message: error.message });
    }
  }
}

module.exports = new expoService();