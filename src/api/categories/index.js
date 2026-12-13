const CategoriesService = require('../../services/postgres/CategoriesService');
const CategoriesHandler = require('./handler');
const routes = require('./routes');

module.exports = routes(new CategoriesHandler(new CategoriesService()));
