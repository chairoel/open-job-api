const { nanoid } = require('nanoid');
const pool = require('./pool');
const InvariantError = require('../../exceptions/InvariantError');
const NotFoundError = require('../../exceptions/NotFoundError');

class CategoriesService {
  constructor() {
    this._pool = pool;
  }

  async addCategory({ name }) {
    const id = `category-${nanoid(16)}`;
    const result = await this._pool.query({
      text: 'INSERT INTO categories (id, name) VALUES ($1, $2) RETURNING id',
      values: [id, name],
    });

    if (!result.rows.length) {
      throw new InvariantError('Kategori gagal ditambahkan');
    }

    return result.rows[0].id;
  }

  async getCategories() {
    const result = await this._pool.query({
      text: `SELECT id, name, created_at, updated_at
             FROM categories
             ORDER BY name ASC`,
    });

    return result.rows;
  }

  async getCategoryById(id) {
    const result = await this._pool.query({
      text: 'SELECT id, name FROM categories WHERE id = $1',
      values: [id],
    });

    if (!result.rows.length) {
      throw new NotFoundError('Kategori tidak ditemukan');
    }

    return result.rows[0];
  }

  async editCategory(id, { name }) {
    const result = await this._pool.query({
      text: `UPDATE categories
             SET name = $1, updated_at = current_timestamp
             WHERE id = $2`,
      values: [name, id],
    });

    if (!result.rowCount) {
      throw new NotFoundError('Kategori tidak ditemukan');
    }
  }

  async deleteCategory(id) {
    const result = await this._pool.query({
      text: 'DELETE FROM categories WHERE id = $1',
      values: [id],
    });

    if (!result.rowCount) {
      throw new NotFoundError('Kategori tidak ditemukan');
    }
  }
}

module.exports = CategoriesService;
