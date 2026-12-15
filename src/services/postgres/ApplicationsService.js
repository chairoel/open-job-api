const { nanoid } = require('nanoid');
const pool = require('./pool');
const InvariantError = require('../../exceptions/InvariantError');
const NotFoundError = require('../../exceptions/NotFoundError');
const ClientError = require('../../exceptions/ClientError');

const APPLICATION_COLUMNS = 'id, user_id, job_id, status';

class ApplicationsService {
  constructor() {
    this._pool = pool;
  }

  async addApplication({ user_id, job_id, status }) {
    const id = `application-${nanoid(16)}`;

    try {
      const result = await this._pool.query({
        text: `INSERT INTO applications (id, user_id, job_id, status)
               VALUES ($1, $2, $3, $4)
               RETURNING id, user_id, job_id, status`,
        values: [id, user_id, job_id, status],
      });

      if (!result.rows.length) {
        throw new InvariantError('Lamaran gagal ditambahkan');
      }

      return result.rows[0];
    } catch (error) {
      if (error instanceof ClientError) {
        throw error;
      }

      if (error.code === '23505') {
        throw new InvariantError('Lamaran untuk lowongan ini sudah ada');
      }

      if (error.code === '23503') {
        throw new InvariantError('User atau job tidak ditemukan');
      }

      throw error;
    }
  }

  async getApplications() {
    const result = await this._pool.query({
      text: `SELECT applications.id,
                    applications.user_id,
                    applications.job_id,
                    applications.status,
                    applications.created_at,
                    users.name AS user_name,
                    users.email AS user_email,
                    jobs.title AS job_title,
                    jobs.job_type,
                    jobs.company_id,
                    jobs.category_id,
                    companies.name AS company_name,
                    categories.name AS category_name
             FROM applications
             INNER JOIN users ON users.id = applications.user_id
             INNER JOIN jobs ON jobs.id = applications.job_id
             INNER JOIN companies ON companies.id = jobs.company_id
             INNER JOIN categories ON categories.id = jobs.category_id
             ORDER BY applications.id ASC`,
    });

    return result.rows;
  }

  async getApplicationById(id) {
    const result = await this._pool.query({
      text: `SELECT ${APPLICATION_COLUMNS} FROM applications WHERE id = $1`,
      values: [id],
    });

    if (!result.rows.length) {
      throw new NotFoundError('Lamaran tidak ditemukan');
    }

    return result.rows[0];
  }

  async getProfileApplications(userId) {
    const result = await this._pool.query({
      text: `SELECT applications.id,
                    applications.user_id,
                    applications.job_id,
                    applications.status,
                    applications.created_at,
                    users.name AS user_name,
                    users.email AS user_email,
                    jobs.title AS job_title,
                    jobs.job_type,
                    jobs.company_id,
                    jobs.category_id,
                    jobs.salary_min,
                    jobs.salary_max,
                    companies.name AS company_name,
                    categories.name AS category_name
             FROM applications
             INNER JOIN users ON users.id = applications.user_id
             INNER JOIN jobs ON jobs.id = applications.job_id
             INNER JOIN companies ON companies.id = jobs.company_id
             INNER JOIN categories ON categories.id = jobs.category_id
             WHERE applications.user_id = $1
             ORDER BY applications.id ASC`,
      values: [userId],
    });

    return result.rows;
  }

  async getApplicationsByUserId(userId) {
    const result = await this._pool.query({
      text: `SELECT ${APPLICATION_COLUMNS}
             FROM applications
             WHERE user_id = $1
             ORDER BY id ASC`,
      values: [userId],
    });

    return result.rows;
  }

  async getApplicationsByJobId(jobId) {
    const result = await this._pool.query({
      text: `SELECT ${APPLICATION_COLUMNS}
             FROM applications
             WHERE job_id = $1
             ORDER BY id ASC`,
      values: [jobId],
    });

    return result.rows;
  }

  async editApplication(id, { status }) {
    const result = await this._pool.query({
      text: 'UPDATE applications SET status = $1 WHERE id = $2',
      values: [status, id],
    });

    if (!result.rowCount) {
      throw new NotFoundError('Lamaran tidak ditemukan');
    }
  }

  async deleteApplication(id) {
    const result = await this._pool.query({
      text: 'DELETE FROM applications WHERE id = $1',
      values: [id],
    });

    if (!result.rowCount) {
      throw new NotFoundError('Lamaran tidak ditemukan');
    }
  }
}

module.exports = ApplicationsService;
