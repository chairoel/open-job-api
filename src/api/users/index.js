const UsersService = require('../../services/postgres/UsersService');
const UsersHandler = require('./handler');
const routes = require('./routes');

const cacheService = require('../../services/redis/CacheService');

const usersService = new UsersService();
const handler = new UsersHandler(usersService, cacheService);

module.exports = routes(handler);
