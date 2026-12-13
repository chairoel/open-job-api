const CompaniesService = require('../../services/postgres/CompaniesService');
const CompaniesHandler = require('./handler');
const routes = require('./routes');

module.exports = routes(new CompaniesHandler(new CompaniesService()));
