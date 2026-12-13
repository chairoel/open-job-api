const BookmarksService = require('../../services/postgres/BookmarksService');
const BookmarksHandler = require('./handler');
const routes = require('./routes');
const cacheService = require('../../services/redis/CacheService');

module.exports = routes(new BookmarksHandler(new BookmarksService(), cacheService));
