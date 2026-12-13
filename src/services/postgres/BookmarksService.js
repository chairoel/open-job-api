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
