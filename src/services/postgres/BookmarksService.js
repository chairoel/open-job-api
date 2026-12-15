const { nanoid } = require('nanoid');
const pool = require('./pool');
const InvariantError = require('../../exceptions/InvariantError');
const NotFoundError = require('../../exceptions/NotFoundError');
const ClientError = require('../../exceptions/ClientError');

const BOOKMARK_COLUMNS = 'id, user_id, job_id';

class BookmarksService {
  constructor() {
    this._pool = pool;
  }

  async addBookmark({ userId, jobId }) {
    const job = await this._pool.query({
      text: 'SELECT id FROM jobs WHERE id = $1',
      values: [jobId],
    });

    if (!job.rows.length) {
      throw new NotFoundError('Lowongan tidak ditemukan');
    }

    const id = `bookmark-${nanoid(16)}`;

    try {
      const result = await this._pool.query({
        text: `INSERT INTO bookmarks (id, user_id, job_id)
               VALUES ($1, $2, $3)
               RETURNING id`,
        values: [id, userId, jobId],
      });

      if (!result.rows.length) {
        throw new InvariantError('Bookmark gagal ditambahkan');
      }

      return result.rows[0].id;
    } catch (error) {
      if (error instanceof ClientError) {
        throw error;
      }

      if (error.code === '23505') {
        throw new InvariantError('Lowongan ini sudah disimpan');
      }

      if (error.code === '23503') {
        throw new NotFoundError('Lowongan tidak ditemukan');
      }

      throw error;
    }
  }

  async getBookmarkListByUserId(userId) {
    const result = await this._pool.query({
      text: `SELECT bookmarks.id,
                    bookmarks.user_id,
                    bookmarks.job_id,
                    jobs.company_id,
                    jobs.category_id,
                    jobs.title AS job_title,
                    jobs.description AS job_description,
                    jobs.job_type,
                    jobs.experience_level,
                    jobs.location_type,
                    jobs.location_city,
                    jobs.salary_min,
                    jobs.salary_max,
                    jobs.is_salary_visible,
                    jobs.status AS job_status,
                    companies.name AS company_name,
                    companies.location AS company_location,
                    categories.name AS category_name
             FROM bookmarks
             INNER JOIN jobs ON jobs.id = bookmarks.job_id
             INNER JOIN companies ON companies.id = jobs.company_id
             INNER JOIN categories ON categories.id = jobs.category_id
             WHERE bookmarks.user_id = $1
             ORDER BY bookmarks.id ASC`,
      values: [userId],
    });

    return result.rows;
  }

  async getBookmarksByUserId(userId) {
    const result = await this._pool.query({
      text: `SELECT ${BOOKMARK_COLUMNS}
             FROM bookmarks
             WHERE user_id = $1
             ORDER BY id ASC`,
      values: [userId],
    });

    return result.rows;
  }

  async getBookmarkById({ id, jobId, userId }) {
    const result = await this._pool.query({
      text: `SELECT ${BOOKMARK_COLUMNS}
             FROM bookmarks
             WHERE id = $1 AND job_id = $2 AND user_id = $3`,
      values: [id, jobId, userId],
    });

    if (!result.rows.length) {
      throw new NotFoundError('Bookmark tidak ditemukan');
    }

    return result.rows[0];
  }

  async deleteBookmarkByUserAndJob(userId, jobId) {
    const result = await this._pool.query({
      text: 'DELETE FROM bookmarks WHERE user_id = $1 AND job_id = $2',
      values: [userId, jobId],
    });

    if (!result.rowCount) {
      throw new NotFoundError('Bookmark tidak ditemukan');
    }
  }
}

module.exports = BookmarksService;
