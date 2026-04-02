const Booth = require('../models/Booth')

class boothService {

  async list(req, res) {
    try {

      const booths = await Booth.find()
        .populate('expo')
       
      res.status(200).json({
        message: "Booths fetched successfully",
        data: booths
      })

    } catch (error) {
      res.status(400).json({ message: error.message })
    }
  }

  async addBooth(req, res) {
    try {

      const booth = await Booth.create(req.body)

      res.status(201).json({
        message: "Booth created successfully",
        data: booth
      })

    } catch (error) {
      res.status(400).json({ message: error.message })
    }
  }

  async updateBooth(req, res) {
    try {

      const { id } = req.params

      const updatedBooth = await Booth.findByIdAndUpdate(
        id,
        req.body,
        { new: true }
      )

      if (!updatedBooth) {
        return res.status(404).json({ message: "Booth not found" })
      }

      res.status(200).json({
        message: "Booth updated successfully",
        data: updatedBooth
      })

    } catch (error) {
      res.status(400).json({ message: error.message })
    }
  }

  async deleteBooth(req, res) {
    try {

      const { id } = req.params

      const deletedBooth = await Booth.findByIdAndDelete(id)

      if (!deletedBooth) {
        return res.status(404).json({ message: "Booth not found" })
      }

      res.status(200).json({
        message: "Booth deleted successfully"
      })

    } catch (error) {
      res.status(400).json({ message: error.message })
    }
  }

}

module.exports = new boothService()