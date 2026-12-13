const DocumentsService = require('../../services/postgres/DocumentsService');
const DocumentsHandler = require('./handler');
const routes = require('./routes');

module.exports = routes(new DocumentsHandler(new DocumentsService()));
