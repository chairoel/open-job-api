const ApplicationsService = require('../../services/postgres/ApplicationsService');
const ApplicationsHandler = require('./handler');
const routes = require('./routes');
const cacheService = require('../../services/redis/CacheService');
const applicationsProducer = require('../../services/rabbitmq/ApplicationsProducer');

module.exports = routes(new ApplicationsHandler(
  new ApplicationsService(),
  cacheService,
  applicationsProducer,
));
