const { nanoid } = require('nanoid');
const pool = require('./pool');
const InvariantError = require('../../exceptions/InvariantError');
const NotFoundError = require('../../exceptions/NotFoundError');
const ClientError = require('../../exceptions/ClientError');

const JOB_COLUMNS = `
  jobs.id,
  jobs.company_id,
  jobs.category_id,
  jobs.title,
  jobs.description,
  jobs.job_type,
  jobs.experience_level,
  jobs.location_type,
  jobs.location_city,
  jobs.salary_min,
  jobs.salary_max,
  jobs.is_salary_visible,
  jobs.status,
  companies.name AS company_name
`;

const JOB_LIST_COLUMNS = `
  jobs.id,
  jobs.company_id,
  jobs.category_id,
  jobs.title,
  jobs.description,
  jobs.job_type,
  jobs.experience_level,
  jobs.location_type,
  jobs.location_city,
  jobs.salary_min,
  jobs.salary_max,
  jobs.status,
  companies.name AS company_name
`;

const JOB_FROM = `
  FROM jobs
  INNER JOIN companies ON companies.id = jobs.company_id
`;

class JobsService {
  constructor() {
    this._pool = pool;
  }

  async addJob({
    company_id,
    category_id,
    title,
    description,
    job_type,
    experience_level,
    location_type,
    location_city = null,
    salary_min = null,
    salary_max = null,
    is_salary_visible = null,
    status,
  }) {
    const id = `job-${nanoid(16)}`;
    const query = {
      text: `INSERT INTO jobs (
               id, company_id, category_id, title, description, job_type,
               experience_level, location_type, location_city, salary_min,
               salary_max, is_salary_visible, status
             ) VALUES (
               $1, $2, $3, $4, $5, $6,
               $7, $8, $9, $10,
               $11, $12, $13
             ) RETURNING id`,
      values: [
        id,
        company_id,
        category_id,
        title,
        description,
        job_type,
        experience_level,
        location_type,
        location_city,
        salary_min,
        salary_max,
        is_salary_visible,
        status,
      ],
    };

    try {
      const result = await this._pool.query(query);

      if (!result.rows.length) {
        throw new InvariantError('Lowongan gagal ditambahkan');
      }

      return result.rows[0].id;
    } catch (error) {
      if (error instanceof ClientError) {
        throw error;
      }

      if (error.code === '23503') {
        throw new InvariantError('Company atau category tidak ditemukan');
      }

      throw error;
    }
  }

  async getJobs({ title = '', companyName = '' } = {}) {
    const conditions = [];
    const values = [];

    if (title !== '') {
      values.push(`%${title}%`);
      conditions.push(`jobs.title ILIKE $${values.length}`);
    }

    if (companyName !== '') {
      values.push(`%${companyName}%`);
      conditions.push(`companies.name ILIKE $${values.length}`);
    }

    const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
    const result = await this._pool.query({
      text: `SELECT ${JOB_LIST_COLUMNS} ${JOB_FROM} ${where} ORDER BY jobs.title ASC`,
      values,
    });

    return result.rows;
  }

  async getJobsByCompanyId(companyId) {
    const result = await this._pool.query({
      text: `SELECT ${JOB_COLUMNS} ${JOB_FROM}
             WHERE jobs.company_id = $1
             ORDER BY jobs.title ASC`,
      values: [companyId],
    });

    return result.rows;
  }

  async getJobsByCategoryId(categoryId) {
    const result = await this._pool.query({
      text: `SELECT ${JOB_COLUMNS} ${JOB_FROM}
             WHERE jobs.category_id = $1
             ORDER BY jobs.title ASC`,
      values: [categoryId],
    });

    return result.rows;
  }

  async getJobById(id) {
    const result = await this._pool.query({
      text: `SELECT ${JOB_COLUMNS} ${JOB_FROM} WHERE jobs.id = $1`,
      values: [id],
    });

    if (!result.rows.length) {
      throw new NotFoundError('Lowongan tidak ditemukan');
    }

    return result.rows[0];
  }

  async editJob(id, payload) {
    const {
      company_id,
      category_id,
      title,
      description,
      job_type,
      experience_level,
      location_type,
      location_city = null,
      salary_min = null,
      salary_max = null,
      is_salary_visible = null,
      status,
    } = payload;

    try {
      const result = await this._pool.query({
        text: `UPDATE jobs SET
                 company_id = $1,
                 category_id = $2,
                 title = $3,
                 description = $4,
                 job_type = $5,
                 experience_level = $6,
                 location_type = $7,
                 location_city = $8,
                 salary_min = $9,
                 salary_max = $10,
                 is_salary_visible = $11,
                 status = $12
               WHERE id = $13`,
        values: [
          company_id,
          category_id,
          title,
          description,
          job_type,
          experience_level,
          location_type,
          location_city,
          salary_min,
          salary_max,
          is_salary_visible,
          status,
          id,
        ],
      });

      if (!result.rowCount) {
        throw new NotFoundError('Lowongan tidak ditemukan');
      }
    } catch (error) {
      if (error instanceof ClientError) {
        throw error;
      }

      if (error.code === '23503') {
        throw new InvariantError('Company atau category tidak ditemukan');
      }

      throw error;
    }
  }

  async deleteJob(id) {
    const result = await this._pool.query({
      text: 'DELETE FROM jobs WHERE id = $1',
      values: [id],
    });

    if (!result.rowCount) {
      throw new NotFoundError('Lowongan tidak ditemukan');
    }
  }
}

module.exports = JobsService;
