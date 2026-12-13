require('dotenv').config();

const amqp = require('amqplib');
const { QUEUE, connectionOptions } = require('./services/rabbitmq/connection');

const consume = async () => {
  const connection = await amqp.connect(connectionOptions());
  const channel = await connection.createChannel();
  await channel.assertQueue(QUEUE, { durable: true });
  console.log(`Consumer menunggu antrean ${QUEUE}`);

  channel.consume(QUEUE, (message) => {
    if (!message) {
      return;
    }

    const payload = JSON.parse(message.content.toString());
    console.log(JSON.stringify({ application_id: payload.application_id }));
    channel.ack(message);
  });
};

consume().catch((error) => {
  console.error(error);
  process.exit(1);
});
