const UsersService = require('../../services/postgres/UsersService');
const ApplicationsService = require('../../services/postgres/ApplicationsService');
const BookmarksService = require('../../services/postgres/BookmarksService');
const ProfileHandler = require('./handler');
const routes = require('./routes');

const handler = new ProfileHandler(
  new UsersService(),
  new ApplicationsService(),
  new BookmarksService(),
);

module.exports = routes(handler);
