const BookmarksService = require('../../services/postgres/BookmarksService');
const BookmarksHandler = require('./handler');
const routes = require('./routes');

module.exports = routes(new BookmarksHandler(new BookmarksService()));
