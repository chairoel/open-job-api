const UsersService = require('../../services/postgres/UsersService');
const UsersHandler = require('./handler');
const routes = require('./routes');

const usersService = new UsersService();
const handler = new UsersHandler(usersService);

module.exports = routes(handler);
