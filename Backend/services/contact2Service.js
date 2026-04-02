// const Contact = require('../models/Contact2')

// class contactService {
//   async submitContact(req, res) {
//     try {
//       const { name, email, phone, message } = req.body

//       // Validate required fields
//       if (!name || !email || !phone || !message) {
//         return res.status(400).json({ 
//           message: "Please fill in all required fields" 
//         })
//       }

//       const contact = await Contact.create({
//         name,
//         email,
//         phone,
//         message,
//         status: "new"
//       })

//       // Here you could also send an email notification
//       // await sendEmailNotification(contact)

//       res.status(201).json({
//         message: "Thank you for your message! We will get back to you soon.",
//         data: contact
//       })

//     } catch (error) {
//       res.status(400).json({ message: error.message })
//     }
//   }

//   async listContacts(req, res) {
//     try {
//       const contacts = await Contact.find().sort({ createdAt: -1 })
//       res.status(200).json({
//         message: "Contacts fetched successfully",
//         data: contacts
//       })
//     } catch (error) {
//       res.status(400).json({ message: error.message })
//     }
//   }

//   async getContact(req, res) {
//     try {
//       const { id } = req.params
//       const contact = await Contact.findById(id)

//       if (!contact) {
//         return res.status(404).json({ message: "Contact not found" })
//       }

//       res.status(200).json({
//         message: "Contact fetched successfully",
//         data: contact
//       })
//     } catch (error) {
//       res.status(400).json({ message: error.message })
//     }
//   }

//   async updateContact(req, res) {
//     try {
//       const { id } = req.params
//       const updatedContact = await Contact.findByIdAndUpdate(
//         id,
//         req.body,
//         { new: true, runValidators: true }
//       )

//       if (!updatedContact) {
//         return res.status(404).json({ message: "Contact not found" })
//       }

//       res.status(200).json({
//         message: "Contact updated successfully",
//         data: updatedContact
//       })
//     } catch (error) {
//       res.status(400).json({ message: error.message })
//     }
//   }

//   async deleteContact(req, res) {
//     try {
//       const { id } = req.params
//       const deletedContact = await Contact.findByIdAndDelete(id)

//       if (!deletedContact) {
//         return res.status(404).json({ message: "Contact not found" })
//       }

//       res.status(200).json({
//         message: "Contact deleted successfully"
//       })
//     } catch (error) {
//       res.status(400).json({ message: error.message })
//     }
//   }
// }

// module.exports = new contactService()



const Contact = require('../models/Contact2');
const emailService = require('./emailService'); // Import the email service

class contactService {
  async submitContact(req, res) {
    try {
      const { name, email, phone, message, userId, userRole } = req.body;

      // Validate required fields
      if (!name || !email || !phone || !message) {
        return res.status(400).json({ 
          message: "Please fill in all required fields" 
        });
      }

      // Determine user role (if from token or guest)
      const role = userRole || (req.user ? req.user.role : 'guest');
      const userIdFromAuth = userId || (req.user ? req.user._id : null);

      const contact = await Contact.create({
        name,
        email,
        phone,
        message,
        userId: userIdFromAuth,
        userRole: role,
        status: "new"
      });

      console.log('📝 New contact saved:', contact._id);

      // Send auto-response to user (don't await - let it run in background)
      emailService.sendAutoResponse(email, name).catch(err => {
        console.error('Auto-response failed:', err);
      });

      // Send notification to admin (don't await - let it run in background)
      emailService.sendAdminNotification(contact).catch(err => {
        console.error('Admin notification failed:', err);
      });

      res.status(201).json({
        message: "Your message has been sent! We'll get back to you soon.",
        data: contact
      });

    } catch (error) {
      console.error('Submit contact error:', error);
      res.status(400).json({ message: error.message });
    }
  }

  async listContacts(req, res) {
    try {
      const contacts = await Contact.find().sort({ createdAt: -1 });
      res.status(200).json({
        message: "Contacts fetched successfully",
        data: contacts
      });
    } catch (error) {
      res.status(400).json({ message: error.message });
    }
  }

  async getContact(req, res) {
    try {
      const { id } = req.params;
      const contact = await Contact.findById(id);

      if (!contact) {
        return res.status(404).json({ message: "Contact not found" });
      }

      res.status(200).json({
        message: "Contact fetched successfully",
        data: contact
      });
    } catch (error) {
      res.status(400).json({ message: error.message });
    }
  }

  async updateContact(req, res) {
    try {
      const { id } = req.params;
      const updateData = req.body;
      
      console.log('Updating contact:', id);
      console.log('Update data:', updateData);

      // If this is a reply, send email to user
      if (updateData.reply && updateData.status === 'replied') {
        // Get the original contact to get user email
        const originalContact = await Contact.findById(id);
        
        if (originalContact) {
          console.log(`📧 Sending reply email to: ${originalContact.email}`);
          
          // Send email reply (await this one so we know if it fails)
          try {
            await emailService.sendReplyEmail(
              originalContact.email,
              originalContact.name,
              updateData.reply,
              originalContact.message
            );
            console.log('✅ Reply email sent successfully');
          } catch (emailError) {
            console.error('❌ Failed to send reply email:', emailError);
            // Continue with update even if email fails
          }
        }
      }

      const updatedContact = await Contact.findByIdAndUpdate(
        id,
        updateData,
        { new: true, runValidators: true }
      );

      if (!updatedContact) {
        return res.status(404).json({ message: "Contact not found" });
      }

      console.log('✅ Contact updated successfully');

      res.status(200).json({
        message: "Contact updated successfully",
        data: updatedContact
      });

    } catch (error) {
      console.error('Update contact error:', error);
      res.status(400).json({ message: error.message });
    }
  }

  async deleteContact(req, res) {
    try {
      const { id } = req.params;
      const deletedContact = await Contact.findByIdAndDelete(id);

      if (!deletedContact) {
        return res.status(404).json({ message: "Contact not found" });
      }

      res.status(200).json({
        message: "Contact deleted successfully"
      });
    } catch (error) {
      res.status(400).json({ message: error.message });
    }
  }
}

module.exports = new contactService();