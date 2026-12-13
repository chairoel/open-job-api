const { nanoid } = require('nanoid');
const bcrypt = require('bcrypt');
const pool = require('./pool');
const InvariantError = require('../../exceptions/InvariantError');
const NotFoundError = require('../../exceptions/NotFoundError');
const AuthenticationError = require('../../exceptions/AuthenticationError');

class UsersService {
  constructor() {
    this._pool = pool;
  }

  async addUser({ name, email, password, role }) {
    await this.verifyNewEmail(email);

    const id = `user-${nanoid(16)}`;
    const hashedPassword = await bcrypt.hash(password, 10);
    const query = {
      text: `INSERT INTO users (id, name, email, password, role)
             VALUES ($1, $2, $3, $4, $5)
             RETURNING id`,
      values: [id, name, email, hashedPassword, role],
    };

    try {
      const result = await this._pool.query(query);

      if (!result.rows.length) {
        throw new InvariantError('User gagal ditambahkan');
      }

      return result.rows[0].id;
    } catch (error) {
      if (error.code === '23505') {
        throw new InvariantError('Email sudah digunakan');
      }

      throw error;
    }
  }

  async verifyNewEmail(email) {
    const result = await this._pool.query({
      text: 'SELECT id FROM users WHERE email = $1',
      values: [email],
    });

    if (result.rows.length > 0) {
      throw new InvariantError('Email sudah digunakan');
    }
  }

  async getUserById(id) {
    const result = await this._pool.query({
      text: 'SELECT id, name, email, role FROM users WHERE id = $1',
      values: [id],
    });

    if (!result.rows.length) {
      throw new NotFoundError('User tidak ditemukan');
    }

    return result.rows[0];
  }

  async verifyUserCredential(email, password) {
    const result = await this._pool.query({
      text: 'SELECT id, password FROM users WHERE email = $1',
      values: [email],
    });

    if (!result.rows.length) {
      throw new AuthenticationError('Kredensial yang Anda berikan salah');
    }

    const { id, password: hashedPassword } = result.rows[0];
    const match = await bcrypt.compare(password, hashedPassword);

    if (!match) {
      throw new AuthenticationError('Kredensial yang Anda berikan salah');
    }

    return id;
  }
}

module.exports = UsersService;
