require('dotenv').config();

const express = require('express');
const { failed } = require('./utils/response');
const errorHandler = require('./middleware/errorHandler');
const users = require('./api/users');
const documents = require('./api/documents');
const authentications = require('./api/authentications');
const companies = require('./api/companies');
const categories = require('./api/categories');
const jobs = require('./api/jobs');
const applications = require('./api/applications');
const bookmarks = require('./api/bookmarks');
const profile = require('./api/profile');

const app = express();

app.use(express.json());

app.use(users);
app.use(documents);
app.use(authentications);
app.use(companies);
app.use(categories);
app.use(jobs);
app.use(applications);
app.use(bookmarks);
app.use(profile);

app.use((req, res) => failed(res, {
  statusCode: 404,
  message: 'Resource tidak ditemukan',
}));

app.use(errorHandler);

module.exports = app;
