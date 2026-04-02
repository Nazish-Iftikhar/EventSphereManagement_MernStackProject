const Exhibitor = require('../models/Exhibitor')

class exhibitorService {

  async list(req, res) {
    try {

      const exhibitors = await Exhibitor.find()
        .populate('user')
        .populate('expo')
         .populate('booth')  

      res.status(200).json({
        message: "Exhibitors fetched successfully",
        data: exhibitors
      })

    } catch (error) {
      res.status(400).json({ message: error.message })
    }
  }

  async addExhibitor(req, res) {
    try {

      const exhibitor = await Exhibitor.create(req.body)

      res.status(201).json({
        message: "Exhibitor created successfully",
        data: exhibitor
      })

    } catch (error) {
      res.status(400).json({ message: error.message })
    }
  }

  async updateExhibitor(req, res) {
    try {

      const { id } = req.params

      const updatedExhibitor = await Exhibitor.findByIdAndUpdate(
        id,
        req.body,
        { new: true, runValidators: true }
      )

      if (!updatedExhibitor) {
        return res.status(404).json({ message: "Exhibitor not found" })
      }

      res.status(200).json({
        message: "Exhibitor updated successfully",
        data: updatedExhibitor
      })

    } catch (error) {
      res.status(400).json({ message: error.message })
    }
  }

  async deleteExhibitor(req, res) {
    try {

      const { id } = req.params

      const deletedExhibitor = await Exhibitor.findByIdAndDelete(id)

      if (!deletedExhibitor) {
        return res.status(404).json({ message: "Exhibitor not found" })
      }

      res.status(200).json({
        message: "Exhibitor deleted successfully"
      })

    } catch (error) {
      res.status(400).json({ message: error.message })
    }
  }

}

module.exports = new exhibitorService()