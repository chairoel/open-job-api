const QUEUE = 'openjob.applications';

const connectionOptions = () => ({
  protocol: 'amqp',
  hostname: process.env.RABBITMQ_HOST,
  port: Number(process.env.RABBITMQ_PORT),
  username: process.env.RABBITMQ_USER,
  password: process.env.RABBITMQ_PASSWORD,
});

module.exports = {
  QUEUE,
  connectionOptions,
};
