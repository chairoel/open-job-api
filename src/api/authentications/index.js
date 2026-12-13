const AuthenticationsService = require('../../services/postgres/AuthenticationsService');
const UsersService = require('../../services/postgres/UsersService');
const TokenManager = require('../../tokenize/TokenManager');
const AuthenticationsHandler = require('./handler');
const routes = require('./routes');

const handler = new AuthenticationsHandler(
  new AuthenticationsService(),
  new UsersService(),
  TokenManager,
);

module.exports = routes(handler);
