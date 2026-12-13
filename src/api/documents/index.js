const DocumentsHandler = require('./handler');
const routes = require('./routes');

module.exports = routes(new DocumentsHandler());
