const ApplicationsService = require('../../services/postgres/ApplicationsService');
const ApplicationsHandler = require('./handler');
const routes = require('./routes');
const cacheService = require('../../services/redis/CacheService');

module.exports = routes(new ApplicationsHandler(new ApplicationsService(), cacheService));
