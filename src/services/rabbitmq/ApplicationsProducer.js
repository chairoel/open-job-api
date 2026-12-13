const amqp = require('amqplib');
const { QUEUE, connectionOptions } = require('./connection');

class ApplicationsProducer {
  constructor() {
    this._connection = null;
    this._channel = null;
    this._connecting = null;
  }

  async _getChannel() {
    if (this._channel) {
      return this._channel;
    }

    if (!this._connecting) {
      this._connecting = this._open().catch((error) => {
        this._connecting = null;
        this._channel = null;
        this._connection = null;
        throw error;
      });
    }

    return this._connecting;
  }

  async _open() {
    this._connection = await amqp.connect(connectionOptions());
    this._connection.on('error', (error) => {
      console.error(error);
    });
    this._channel = await this._connection.createChannel();
    await this._channel.assertQueue(QUEUE, { durable: true });
    return this._channel;
  }

  async publishApplicationCreated(applicationId) {
    const channel = await this._getChannel();
    const body = Buffer.from(JSON.stringify({
      application_id: applicationId,
    }));
    const sent = channel.sendToQueue(QUEUE, body, {
      persistent: true,
      contentType: 'application/json',
    });

    if (!sent) {
      throw new Error('Pesan lamaran gagal dikirim ke RabbitMQ');
    }
  }

  async close() {
    if (this._channel) {
      await this._channel.close();
    }

    if (this._connection) {
      await this._connection.close();
    }

    this._channel = null;
    this._connection = null;
    this._connecting = null;
  }
}

module.exports = new ApplicationsProducer();
