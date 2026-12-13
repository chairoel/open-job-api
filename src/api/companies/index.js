const CompaniesService = require('../../services/postgres/CompaniesService');
const CompaniesHandler = require('./handler');
const routes = require('./routes');
const cacheService = require('../../services/redis/CacheService');

module.exports = routes(new CompaniesHandler(new CompaniesService(), cacheService));
