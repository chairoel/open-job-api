const nodemailer = require('nodemailer');

class MailSender {
  constructor() {
    this._transporter = nodemailer.createTransport({
      host: process.env.MAIL_HOST,
      port: Number(process.env.MAIL_PORT),
      auth: {
        user: process.env.MAIL_USER,
        pass: process.env.MAIL_PASSWORD,
      },
    });
  }

  sendEmail(targetEmail, content) {
    return this._transporter.sendMail({
      from: process.env.MAIL_USER,
      to: targetEmail,
      subject: 'Lamaran baru di OpenJob',
      text: content,
    });
  }
}

module.exports = MailSender;
