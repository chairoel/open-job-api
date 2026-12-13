const { nanoid } = require('nanoid');
const pool = require('./pool');
const InvariantError = require('../../exceptions/InvariantError');

class AuthenticationsService {
  constructor() {
    this._pool = pool;
  }

  async addRefreshToken(token, userId) {
    const id = `auth-${nanoid(16)}`;
    await this._pool.query({
      text: `INSERT INTO authentications (id, token, user_id)
             VALUES ($1, $2, $3)`,
      values: [id, token, userId],
    });
  }

  async verifyRefreshToken(token) {
    const result = await this._pool.query({
      text: 'SELECT id FROM authentications WHERE token = $1',
      values: [token],
    });

    if (!result.rows.length) {
      throw new InvariantError('Refresh token tidak valid');
    }
  }

  async deleteRefreshToken(token) {
    await this.verifyRefreshToken(token);

    await this._pool.query({
      text: 'DELETE FROM authentications WHERE token = $1',
      values: [token],
    });
  }
}

module.exports = AuthenticationsService;
