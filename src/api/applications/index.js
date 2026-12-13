const ApplicationsService = require('../../services/postgres/ApplicationsService');
const ApplicationsHandler = require('./handler');
const routes = require('./routes');

module.exports = routes(new ApplicationsHandler(new ApplicationsService()));
