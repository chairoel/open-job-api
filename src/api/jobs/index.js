const JobsService = require('../../services/postgres/JobsService');
const JobsHandler = require('./handler');
const routes = require('./routes');

module.exports = routes(new JobsHandler(new JobsService()));
