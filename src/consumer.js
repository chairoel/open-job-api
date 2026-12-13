require('dotenv').config();

const amqp = require('amqplib');
const nodemailer = require('nodemailer');
const { QUEUE, connectionOptions } = require('./services/rabbitmq/connection');
const ApplicationsService = require('./services/postgres/ApplicationsService');
const MailSender = require('./services/mail/MailSender');

const applicationsService = new ApplicationsService();
const mailSender = new MailSender();

const buildContent = (detail) => [
  'Ada lamaran baru pada lowongan Anda.',
  `Email pelamar: ${detail.applicant_email}`,
  `Nama pelamar: ${detail.applicant_name}`,
  `Tanggal lamaran: ${detail.applied_at}`,
].join('\n');

const consume = async () => {
  const connection = await amqp.connect(connectionOptions());
  const channel = await connection.createChannel();
  await channel.assertQueue(QUEUE, { durable: true });
  await channel.prefetch(1);
  console.log(`Consumer menunggu antrean ${QUEUE}`);

  channel.consume(QUEUE, async (message) => {
    if (!message) {
      return;
    }

    try {
      const payload = JSON.parse(message.content.toString());
      const applicationId = payload.application_id;

      if (typeof applicationId !== 'string' || applicationId.length === 0) {
        throw new Error('Pesan lamaran tidak memuat application_id');
      }

      const detail = await applicationsService.getApplicationNotificationById(applicationId);

      if (!detail) {
        console.error(`Data email untuk lamaran ${applicationId} tidak ditemukan`);
        channel.ack(message);
        return;
      }

      const info = await mailSender.sendEmail(detail.owner_email, buildContent(detail));
      const previewUrl = nodemailer.getTestMessageUrl(info);
      console.log(JSON.stringify({
        application_id: applicationId,
        to: detail.owner_email,
        messageId: info.messageId,
        ...(previewUrl ? { previewUrl } : {}),
      }));
      channel.ack(message);
    } catch (error) {
      console.error(error);
      channel.nack(message, false, !message.fields.redelivered);
    }
  });
};

consume().catch((error) => {
  console.error(error);
  process.exit(1);
});
