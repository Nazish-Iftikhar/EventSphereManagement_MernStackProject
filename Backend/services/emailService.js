const nodemailer = require('nodemailer');

class EmailService {
  constructor() {
    // Remove spaces from app password if they exist
    const emailPass = process.env.EMAIL_PASS ? process.env.EMAIL_PASS.replace(/\s/g, '') : '';
    
    console.log('Initializing email service...');
    
    this.transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: process.env.EMAIL_USER,
        pass: emailPass
      }
    });
  }

  async sendReplyEmail(userEmail, userName, replyMessage, originalMessage) {
    console.log(`📧 Attempting to send reply email to: ${userEmail}`);
    
    try {
      const mailOptions = {
        from: `"EventSphere Support" <${process.env.EMAIL_USER}>`,
        to: userEmail,
        subject: 'Re: Your Message to EventSphere Support',
        html: `
          <!DOCTYPE html>
          <html>
          <head>
            <style>
              body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
              .container { max-width: 600px; margin: 0 auto; padding: 20px; }
              .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 20px; text-align: center; border-radius: 10px 10px 0 0; }
              .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
              .reply-box { background: #e8f4fd; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #28a745; }
              .original-box { background: white; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #667eea; }
              .footer { text-align: center; margin-top: 30px; padding-top: 20px; border-top: 1px solid #ddd; font-size: 12px; color: #666; }
            </style>
          </head>
          <body>
            <div class="container">
              <div class="header">
                <h2>EventSphere Support Team</h2>
              </div>
              <div class="content">
                <h3>Hello ${userName},</h3>
                <p>Thank you for reaching out to us. Here's our response to your inquiry:</p>
                <div class="reply-box">
                  <strong>Our Reply:</strong>
                  <p style="margin-top: 10px;">${replyMessage}</p>
                </div>
                <div class="original-box">
                  <strong>Your Original Message:</strong>
                  <p style="margin-top: 10px; color: #666;">${originalMessage}</p>
                </div>
                <p>If you have any further questions, feel free to reply to this email.</p>
                <div class="footer">
                  <p>Best regards,<br>The EventSphere Team</p>
                </div>
              </div>
            </div>
          </body>
          </html>
        `,
        // Plain text version for email clients that don't support HTML
        text: `
          Hello ${userName},
          
          Thank you for reaching out to us. Here's our response to your inquiry:
          
          OUR REPLY:
          ${replyMessage}
          
          YOUR ORIGINAL MESSAGE:
          ${originalMessage}
          
          If you have any further questions, feel free to reply to this email.
          
          Best regards,
          The EventSphere Team
        `
      };

      const info = await this.transporter.sendMail(mailOptions);
      console.log('✅ Reply email sent successfully!');
      console.log('📨 Message ID:', info.messageId);
      return { success: true, messageId: info.messageId };
      
    } catch (error) {
      console.error('❌ Error sending reply email:', error);
      throw error;
    }
  }

  async sendAutoResponse(userEmail, userName) {
    try {
      const mailOptions = {
        from: `"EventSphere" <${process.env.EMAIL_USER}>`,
        to: userEmail,
        subject: 'Thank you for contacting EventSphere',
        html: `
          <!DOCTYPE html>
          <html>
          <head>
            <style>
              body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
              .container { max-width: 600px; margin: 0 auto; padding: 20px; }
              .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 20px; text-align: center; border-radius: 10px 10px 0 0; }
              .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
              .footer { text-align: center; margin-top: 30px; padding-top: 20px; border-top: 1px solid #ddd; font-size: 12px; color: #666; }
            </style>
          </head>
          <body>
            <div class="container">
              <div class="header">
                <h2>We've Received Your Message!</h2>
              </div>
              <div class="content">
                <h3>Hello ${userName},</h3>
                <p>Thank you for contacting EventSphere support. We have received your message and our team will review it shortly.</p>
                <p>Our support team typically responds within 24-48 hours.</p>
                <p>Best regards,<br>The EventSphere Team</p>
                <div class="footer">
                  <p>© ${new Date().getFullYear()} EventSphere. All rights reserved.</p>
                </div>
              </div>
            </div>
          </body>
          </html>
        `
      };

      const info = await this.transporter.sendMail(mailOptions);
      console.log('✅ Auto-response sent to:', userEmail);
      return { success: true, messageId: info.messageId };
      
    } catch (error) {
      console.error('❌ Error sending auto-response:', error);
      throw error;
    }
  }

  async sendAdminNotification(contact) {
    try {
      const mailOptions = {
        from: `"EventSphere Contact" <${process.env.EMAIL_USER}>`,
        to: process.env.EMAIL_USER, // Send to admin (same email)
        subject: `📬 New Contact Message from ${contact.name}`,
        html: `
          <!DOCTYPE html>
          <html>
          <head>
            <style>
              body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
              .container { max-width: 600px; margin: 0 auto; padding: 20px; }
              .header { background: #dc3545; color: white; padding: 20px; text-align: center; border-radius: 10px 10px 0 0; }
              .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
              .info-box { background: white; padding: 20px; border-radius: 8px; margin: 20px 0; }
            </style>
          </head>
          <body>
            <div class="container">
              <div class="header">
                <h2>📬 New Contact Message</h2>
              </div>
              <div class="content">
                <h3>Message Details:</h3>
                <div class="info-box">
                  <p><strong>From:</strong> ${contact.name}</p>
                  <p><strong>Email:</strong> ${contact.email}</p>
                  <p><strong>Phone:</strong> ${contact.phone || 'Not provided'}</p>
                  <p><strong>Received:</strong> ${new Date(contact.createdAt).toLocaleString()}</p>
                </div>
                <h4>Message:</h4>
                <div class="info-box">
                  <p>${contact.message}</p>
                </div>
              </div>
            </div>
          </body>
          </html>
        `
      };

      const info = await this.transporter.sendMail(mailOptions);
      console.log('✅ Admin notification sent');
      return { success: true, messageId: info.messageId };
      
    } catch (error) {
      console.error('❌ Error sending admin notification:', error);
      throw error;
    }
  }
}

module.exports = new EmailService();