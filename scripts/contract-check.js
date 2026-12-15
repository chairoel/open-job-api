require('dotenv').config();

const jwt = require('jsonwebtoken');
const app = require('../src/app');
const pool = require('../src/services/postgres/pool');

const failures = [];

const assert = (condition, message) => {
  if (!condition) {
    failures.push(message);
    console.error(`FAIL ${message}`);
    return;
  }

  console.log(`OK   ${message}`);
};

const request = async (method, path, { token, body, raw } = {}) => {
  const headers = {};

  if (body !== undefined || raw !== undefined) {
    headers['Content-Type'] = 'application/json';
  }

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`http://127.0.0.1:${port}${path}`, {
    method,
    headers,
    body: raw !== undefined ? raw : body === undefined ? undefined : JSON.stringify(body),
  });
  const text = await response.text();
  let json = null;

  try {
    json = JSON.parse(text);
  } catch (error) {
    json = { raw: text };
  }

  return {
    status: response.status,
    json,
    contentType: response.headers.get('content-type') || '',
  };
};

const expectStatus = (response, status, label) => {
  assert(response.status === status, `${label} -> HTTP ${response.status}, diharapkan ${status}`);
  assert(response.contentType.includes('application/json'), `${label} content-type json`);
  if (status >= 400) {
    assert(response.json.status === 'failed', `${label} status failed`);
    assert(typeof response.json.message === 'string' && response.json.message.length > 0, `${label} punya message`);
  } else {
    assert(response.json.status === 'success', `${label} status success`);
  }
};

let port;
let server;

const run = async () => {
  server = app.listen(0, '127.0.0.1');
  await new Promise((resolve) => server.once('listening', resolve));
  port = server.address().port;

  const john = {
    name: 'John Doe',
    email: 'john@example.com',
    password: 'password123',
    role: 'user',
  };

  const createdUser = await request('POST', '/users', { body: john });
  expectStatus(createdUser, 201, 'POST /users John');
  const userId = createdUser.json.data && createdUser.json.data.id;
  assert(typeof userId === 'string' && userId.length > 0, 'user id teks');

  for (const [label, body] of [
    ['body kosong', {}],
    ['name saja', { name: 'John Doe' }],
    ['email tidak valid', { ...john, email: 'bukan-email' }],
    ['tanpa password', { name: john.name, email: 'lain@example.com', role: 'user' }],
    ['password 123', { ...john, email: 'short@example.com', password: '123' }],
  ]) {
    const response = await request('POST', '/users', { body });
    expectStatus(response, 400, `POST /users ditolak: ${label}`);
  }

  const duplicate = await request('POST', '/users', { body: john });
  expectStatus(duplicate, 400, 'email kembar');

  const gotUser = await request('GET', `/users/${userId}`);
  expectStatus(gotUser, 200, 'GET /users/:id');
  assert(gotUser.json.data.name === 'John Doe', 'nama John Doe');
  assert(!Object.prototype.hasOwnProperty.call(gotUser.json.data, 'password'), 'password tidak ikut');

  const missingUser = await request('GET', '/users/xxx');
  expectStatus(missingUser, 404, 'GET /users/xxx');

  const badLoginType = await request('POST', '/authentications', {
    body: { email: 1, password: 2 },
  });
  expectStatus(badLoginType, 400, 'login tipe bukan string');

  const unknownLogin = await request('POST', '/authentications', {
    body: { email: 'tidak-ada@example.com', password: 'password123' },
  });
  expectStatus(unknownLogin, 401, 'email tidak terdaftar');

  const wrongPassword = await request('POST', '/authentications', {
    body: { email: john.email, password: 'salahbanget' },
  });
  expectStatus(wrongPassword, 401, 'password salah');

  const login = await request('POST', '/authentications', {
    body: { email: john.email, password: john.password },
  });
  expectStatus(login, 200, 'login John');
  const { accessToken, refreshToken } = login.json.data;
  assert(typeof accessToken === 'string', 'accessToken ada');
  assert(typeof refreshToken === 'string', 'refreshToken ada');

  const accessPayload = jwt.verify(accessToken, process.env.ACCESS_TOKEN_KEY);
  assert(accessPayload.id === userId, 'payload access token berisi id user');
  assert(accessPayload.exp - accessPayload.iat === 3 * 60 * 60, 'access token berlaku 3 jam');
  const refreshPayload = jwt.verify(refreshToken, process.env.REFRESH_TOKEN_KEY);
  assert(refreshPayload.id === userId, 'payload refresh token berisi id user');

  const noToken = await request('POST', '/companies', {
    body: { name: 'X', location: 'Y' },
  });
  expectStatus(noToken, 401, 'tanpa token');

  const badToken = await request('GET', '/profile', { token: 'bukan-token' });
  expectStatus(badToken, 401, 'token rusak');

  const accessAsRefresh = await request('PUT', '/authentications', {
    body: { refreshToken: accessToken },
  });
  expectStatus(accessAsRefresh, 400, 'access token dipakai sebagai refresh');

  const garbageRefresh = await request('PUT', '/authentications', {
    body: { refreshToken: 'sampah' },
  });
  expectStatus(garbageRefresh, 400, 'refresh sampah');

  const emptyRefresh = await request('PUT', '/authentications', { body: {} });
  expectStatus(emptyRefresh, 400, 'body refresh kosong');

  const refreshed = await request('PUT', '/authentications', { body: { refreshToken } });
  expectStatus(refreshed, 200, 'refresh valid');
  assert(typeof refreshed.json.data.accessToken === 'string', 'access token baru');

  const companyBody = {
    name: 'Tech Corp Indonesia',
    location: 'Jakarta',
    description: 'Leading technology company in Indonesia',
  };
  const badCompany = await request('POST', '/companies', {
    token: accessToken,
    body: { name: 123, location: 'Jakarta' },
  });
  expectStatus(badCompany, 400, 'company name bukan string');

  const createdCompany = await request('POST', '/companies', {
    token: accessToken,
    body: companyBody,
  });
  expectStatus(createdCompany, 201, 'POST /companies');
  const companyId = createdCompany.json.data.id;

  const companies = await request('GET', '/companies');
  expectStatus(companies, 200, 'GET /companies');
  assert(Array.isArray(companies.json.data.companies) && companies.json.data.companies.length >= 1, 'data.companies');
  const listedCompany = companies.json.data.companies.find((item) => item.id === companyId);
  assert(
    listedCompany
    && Object.keys(listedCompany).sort().join() === ['created_at', 'description', 'id', 'location', 'name', 'updated_at'].join(),
    'daftar perusahaan punya 6 kunci',
  );

  const company = await request('GET', `/companies/${companyId}`);
  expectStatus(company, 200, 'GET /companies/:id');
  assert(company.json.data.id === companyId && company.json.data.name === 'Tech Corp Indonesia', 'nama perusahaan sebelum update');
  assert(
    Object.keys(company.json.data).sort().join() === ['description', 'id', 'location', 'name'].join(),
    'detail perusahaan tetap 4 kunci',
  );

  const missingCompany = await request('GET', '/companies/xxx');
  expectStatus(missingCompany, 404, 'GET company xxx');

  const updatedCompany = await request('PUT', `/companies/${companyId}`, {
    token: accessToken,
    body: { ...companyBody, name: 'Tech Corp Updated' },
  });
  expectStatus(updatedCompany, 200, 'PUT company');
  assert(typeof updatedCompany.json.message === 'string', 'PUT company message');

  const missingCompanyPut = await request('PUT', '/companies/xxx', {
    token: accessToken,
    body: companyBody,
  });
  expectStatus(missingCompanyPut, 404, 'PUT company xxx');

  const emptyCategory = await request('POST', '/categories', {
    token: accessToken,
    body: { name: '' },
  });
  expectStatus(emptyCategory, 400, 'category name kosong');

  const createdCategory = await request('POST', '/categories', {
    token: accessToken,
    body: { name: 'Software Engineering' },
  });
  expectStatus(createdCategory, 201, 'POST /categories');
  const categoryId = createdCategory.json.data.id;

  const categories = await request('GET', '/categories');
  expectStatus(categories, 200, 'GET /categories');
  assert(Array.isArray(categories.json.data.categories), 'data.categories');
  const listedCategory = categories.json.data.categories.find((item) => item.id === categoryId);
  assert(
    listedCategory
    && Object.keys(listedCategory).sort().join() === ['created_at', 'id', 'name', 'updated_at'].join(),
    'daftar kategori punya 4 kunci',
  );

  const category = await request('GET', `/categories/${categoryId}`);
  expectStatus(category, 200, 'GET /categories/:id');
  assert(category.json.data.name === 'Software Engineering', 'nama kategori sebelum update');
  assert(
    Object.keys(category.json.data).sort().join() === ['id', 'name'].join(),
    'detail kategori tetap 2 kunci',
  );
  expectStatus(await request('GET', '/categories/xxx'), 404, 'GET category xxx');

  const otherCompany = await request('POST', '/companies', {
    token: accessToken,
    body: { name: 'Other Studio', location: 'Bandung', description: '' },
  });
  const otherCompanyId = otherCompany.json.data.id;
  const otherCategory = await request('POST', '/categories', {
    token: accessToken,
    body: { name: 'Design' },
  });
  const otherCategoryId = otherCategory.json.data.id;

  const jobBody = {
    company_id: companyId,
    category_id: categoryId,
    title: 'Senior Backend Developer',
    description: 'We are looking for experienced backend developer',
    job_type: 'full-time',
    experience_level: 'senior',
    location_type: 'remote',
    location_city: 'Jakarta',
    salary_min: 15000000,
    salary_max: 25000000,
    is_salary_visible: true,
    status: 'open',
  };

  expectStatus(await request('POST', '/jobs', { token: accessToken, body: {} }), 400, 'job body kosong');
  expectStatus(await request('POST', '/jobs', {
    token: accessToken,
    body: { title: 'Senior Backend Developer' },
  }), 400, 'job title saja');

  const shortJob = await request('POST', '/jobs', {
    token: accessToken,
    body: {
      company_id: companyId,
      category_id: categoryId,
      title: 'Support Engineer',
      description: 'Membantu pengguna',
      job_type: 'contract',
      experience_level: 'junior',
      location_type: 'onsite',
      status: 'open',
    },
  });
  expectStatus(shortJob, 201, 'job payload pendek');

  const createdJob = await request('POST', '/jobs', { token: accessToken, body: jobBody });
  expectStatus(createdJob, 201, 'POST /jobs');
  const jobId = createdJob.json.data.id;

  await request('POST', '/jobs', {
    token: accessToken,
    body: {
      ...jobBody,
      company_id: otherCompanyId,
      category_id: otherCategoryId,
      title: 'Product Designer',
      status: 'open',
    },
  });

  const jobs = await request('GET', '/jobs');
  expectStatus(jobs, 200, 'GET /jobs');
  assert(jobs.json.data.jobs.some((job) => job.title === 'Senior Backend Developer' && job.company_name === 'Tech Corp Updated' && job.company_id === companyId && job.category_id === categoryId), 'list job punya title, company_id, category_id, company_name');
  const listedJob = jobs.json.data.jobs.find((item) => item.id === jobId);
  assert(
    listedJob
    && Object.keys(listedJob).length === 13
    && listedJob.is_salary_visible === undefined
    && listedJob.company_name,
    'daftar lowongan 13 kunci',
  );

  const job = await request('GET', `/jobs/${jobId}`);
  expectStatus(job, 200, 'GET /jobs/:id');
  assert(job.json.data.id === jobId && job.json.data.title === 'Senior Backend Developer', 'title sebelum update');
  assert(Object.keys(job.json.data).length === 14 && job.json.data.is_salary_visible === true, 'detail lowongan tetap 14 kunci');
  expectStatus(await request('GET', '/jobs/xxx'), 404, 'GET job xxx');

  const byCompany = await request('GET', `/jobs/company/${companyId}`);
  expectStatus(byCompany, 200, 'GET /jobs/company/:id');
  assert(byCompany.json.data.jobs.every((item) => item.company_id === companyId), 'filter company id');

  const unknownCompanyJobs = await request('GET', '/jobs/company/xxx');
  expectStatus(unknownCompanyJobs, 200, 'company tidak dikenal');
  assert(Array.isArray(unknownCompanyJobs.json.data.jobs) && unknownCompanyJobs.json.data.jobs.length === 0, 'array kosong untuk company asing');

  const byCategory = await request('GET', `/jobs/category/${categoryId}`);
  expectStatus(byCategory, 200, 'GET /jobs/category/:id');
  const unknownCategoryJobs = await request('GET', '/jobs/category/xxx');
  expectStatus(unknownCategoryJobs, 200, 'category tidak dikenal');
  assert(unknownCategoryJobs.json.data.jobs.length === 0, 'array kosong untuk category asing');

  const byTitle = await request('GET', '/jobs?title=Backend');
  assert(byTitle.status === 200 && byTitle.json.data.jobs.length > 0 && byTitle.json.data.jobs.every((item) => item.title.toLowerCase().includes('backend')), 'filter title Backend');

  const byTitleCase = await request('GET', '/jobs?title=backend');
  assert(byTitleCase.status === 200 && byTitleCase.json.data.jobs.length === byTitle.json.data.jobs.length, 'filter title tidak peduli kapital');

  const byCompanyName = await request('GET', '/jobs?company-name=Tech%20Corp');
  assert(byCompanyName.status === 200 && byCompanyName.json.data.jobs.length > 0 && byCompanyName.json.data.jobs.every((item) => item.company_name.toLowerCase().includes('tech corp')), 'filter company-name');

  const byBoth = await request('GET', '/jobs?title=Developer&company-name=Tech');
  assert(byBoth.status === 200 && byBoth.json.data.jobs.every((item) => item.title.toLowerCase().includes('developer') && item.company_name.toLowerCase().includes('tech')), 'filter title dan company-name');

  const byNone = await request('GET', '/jobs?title=NonExistentJobTitle12345');
  expectStatus(byNone, 200, 'title tidak ada');
  assert(byNone.json.data.jobs.length === 0, 'hasil pencarian kosong');

  const unfiltered = await request('GET', '/jobs?title=&company-name=');
  const allJobs = await request('GET', '/jobs');
  assert(unfiltered.status === 200 && unfiltered.json.data.jobs.length === allJobs.json.data.jobs.length, 'parameter kosong berarti tanpa filter');

  const closed = await request('PUT', `/jobs/${jobId}`, {
    token: accessToken,
    body: { ...jobBody, status: 'close' },
  });
  expectStatus(closed, 200, 'PUT job status close');
  const closedJob = await request('GET', `/jobs/${jobId}`);
  assert(closedJob.json.data.status === 'close', 'status tersimpan close');

  const applicationBody = {
    user_id: userId,
    job_id: jobId,
    status: 'pending',
  };
  const createdApplication = await request('POST', '/applications', {
    token: accessToken,
    body: applicationBody,
  });
  expectStatus(createdApplication, 201, 'POST /applications');
  const applicationId = createdApplication.json.data.id;

  expectStatus(await request('GET', '/applications'), 401, 'GET applications tanpa token');

  const applications = await request('GET', '/applications', { token: accessToken });
  expectStatus(applications, 200, 'GET /applications');
  assert(applications.json.data.applications.some((item) => item.user_id === userId && item.job_id === jobId), 'data.applications berisi user_id dan job_id');
  const listedApplication = applications.json.data.applications.find((item) => item.id === applicationId);
  assert(listedApplication && Object.keys(listedApplication).length === 13, 'daftar lamaran 13 kunci');

  const oneApplication = await request('GET', `/applications/${applicationId}`, { token: accessToken });
  expectStatus(oneApplication, 200, 'GET /applications/:id');
  assert(Object.keys(oneApplication.json.data).length === 4 && oneApplication.json.data.status === 'pending', 'detail lamaran tetap 4 kunci');
  expectStatus(await request('GET', '/applications/xxx', { token: accessToken }), 404, 'GET application xxx');

  const byUser = await request('GET', `/applications/user/${userId}`, { token: accessToken });
  expectStatus(byUser, 200, 'GET /applications/user/:userId');
  assert(byUser.json.data.applications.every((item) => item.user_id === userId), 'lamaran user');

  const unknownUserApplications = await request('GET', '/applications/user/xxx', { token: accessToken });
  expectStatus(unknownUserApplications, 200, 'user lamaran tidak dikenal');
  assert(unknownUserApplications.json.data.applications.length === 0, 'array kosong user asing');

  const byJob = await request('GET', `/applications/job/${jobId}`, { token: accessToken });
  expectStatus(byJob, 200, 'GET /applications/job/:jobId');
  const unknownJobApplications = await request('GET', '/applications/job/xxx', { token: accessToken });
  assert(unknownJobApplications.status === 200 && unknownJobApplications.json.data.applications.length === 0, 'array kosong job asing');

  const accepted = await request('PUT', `/applications/${applicationId}`, {
    token: accessToken,
    body: { status: 'accepted' },
  });
  expectStatus(accepted, 200, 'PUT application accepted');
  const acceptedRow = await request('GET', `/applications/${applicationId}`, { token: accessToken });
  assert(acceptedRow.json.data.status === 'accepted', 'status accepted tersimpan');

  const createdBookmark = await request('POST', `/jobs/${jobId}/bookmark`, { token: accessToken });
  expectStatus(createdBookmark, 201, 'POST bookmark');
  const bookmarkId = createdBookmark.json.data.id;

  expectStatus(await request('GET', '/bookmarks'), 401, 'GET bookmarks tanpa token');

  const bookmarks = await request('GET', '/bookmarks', { token: accessToken });
  expectStatus(bookmarks, 200, 'GET /bookmarks');
  assert(bookmarks.json.data.bookmarks.some((item) => item.id === bookmarkId && item.user_id === userId && item.job_id === jobId), 'data.bookmarks');
  const listedBookmark = bookmarks.json.data.bookmarks.find((item) => item.id === bookmarkId);
  assert(listedBookmark && Object.keys(listedBookmark).length === 18, 'daftar bookmark 18 kunci');

  const bookmark = await request('GET', `/jobs/${jobId}/bookmark/${bookmarkId}`, { token: accessToken });
  expectStatus(bookmark, 200, 'GET bookmark detail');
  assert(bookmark.json.data.id === bookmarkId, 'detail bookmark id');
  expectStatus(await request('GET', `/jobs/${jobId}/bookmark/xxx`, { token: accessToken }), 404, 'GET bookmark xxx');

  const profileDenied = await request('GET', '/profile');
  expectStatus(profileDenied, 401, 'profile tanpa token');

  const profile = await request('GET', '/profile', { token: accessToken });
  expectStatus(profile, 200, 'GET /profile');
  assert(profile.json.data.id === userId && profile.json.data.name === 'John Doe' && profile.json.data.email === 'john@example.com' && profile.json.data.role === 'user', 'profile John');
  assert(!Object.prototype.hasOwnProperty.call(profile.json.data, 'password'), 'profile tanpa password');

  const profileApplications = await request('GET', '/profile/applications', { token: accessToken });
  expectStatus(profileApplications, 200, 'GET /profile/applications');
  assert(profileApplications.json.data.applications.every((item) => item.user_id === userId), 'lamaran milik user login');
  const profileApplication = profileApplications.json.data.applications.find((item) => item.id === applicationId);
  assert(profileApplication && Object.keys(profileApplication).length === 15, 'lamaran profil 15 kunci');

  const profileBookmarks = await request('GET', '/profile/bookmarks', { token: accessToken });
  expectStatus(profileBookmarks, 200, 'GET /profile/bookmarks');
  assert(profileBookmarks.json.data.bookmarks.every((item) => item.user_id === userId), 'bookmark milik user login');
  assert(profileBookmarks.json.data.bookmarks.every((item) => Object.keys(item).length === 3), 'bookmark profil tetap 3 kunci');

  const logoutMissingBody = await request('DELETE', '/authentications', {
    token: accessToken,
    body: {},
  });
  expectStatus(logoutMissingBody, 400, 'logout tanpa refreshToken');

  const logoutMissingToken = await request('DELETE', '/authentications', {
    token: accessToken,
    body: { refreshToken: 'tidak-ada' },
  });
  expectStatus(logoutMissingToken, 400, 'logout token tidak ada');

  const logout = await request('DELETE', '/authentications', {
    token: accessToken,
    body: { refreshToken },
  });
  expectStatus(logout, 200, 'logout');
  assert(typeof logout.json.message === 'string', 'logout message');

  const refreshAfterLogout = await request('PUT', '/authentications', { body: { refreshToken } });
  expectStatus(refreshAfterLogout, 400, 'refresh setelah logout');

  expectStatus(await request('DELETE', `/jobs/${jobId}/bookmark`, { token: accessToken }), 200, 'DELETE bookmark');
  expectStatus(await request('DELETE', `/applications/${applicationId}`, { token: accessToken }), 200, 'DELETE application');
  expectStatus(await request('DELETE', `/jobs/${jobId}`, { token: accessToken }), 200, 'DELETE job');
  expectStatus(await request('DELETE', `/companies/${companyId}`, { token: accessToken }), 200, 'DELETE company');
  expectStatus(await request('DELETE', '/companies/xxx', { token: accessToken }), 404, 'DELETE company xxx');
  expectStatus(await request('DELETE', `/categories/${categoryId}`, { token: accessToken }), 200, 'DELETE category');
  expectStatus(await request('DELETE', '/categories/xxx', { token: accessToken }), 404, 'DELETE category xxx');
};

run()
  .catch((error) => {
    console.error(error);
    failures.push(error.message);
  })
  .finally(async () => {
    if (server) {
      await new Promise((resolve) => server.close(resolve));
    }
    await pool.end();
    if (failures.length) {
      console.error(`\n${failures.length} pengujian gagal`);
      process.exit(1);
    }
    console.log('\nSemua pengujian kontrak lulus');
  });
