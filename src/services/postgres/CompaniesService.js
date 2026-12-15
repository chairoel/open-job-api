const { nanoid } = require('nanoid');
const pool = require('./pool');
const InvariantError = require('../../exceptions/InvariantError');
const NotFoundError = require('../../exceptions/NotFoundError');

class CompaniesService {
  constructor() {
    this._pool = pool;
  }

  async addCompany({ name, location, description = null }, ownerId) {
    const id = `company-${nanoid(16)}`;
    const result = await this._pool.query({
      text: `INSERT INTO companies (id, name, location, description, owner_id)
             VALUES ($1, $2, $3, $4, $5)
             RETURNING id`,
      values: [id, name, location, description, ownerId],
    });

    if (!result.rows.length) {
      throw new InvariantError('Perusahaan gagal ditambahkan');
    }

    return result.rows[0].id;
  }

  async getCompanies() {
    const result = await this._pool.query({
      text: `SELECT id, name, location, description, created_at, updated_at
             FROM companies
             ORDER BY name ASC`,
    });

    return result.rows;
  }

  async getCompanyById(id) {
    const result = await this._pool.query({
      text: `SELECT id, name, location, description
             FROM companies
             WHERE id = $1`,
      values: [id],
    });

    if (!result.rows.length) {
      throw new NotFoundError('Perusahaan tidak ditemukan');
    }

    return result.rows[0];
  }

  async editCompany(id, { name, location, description = null }) {
    const result = await this._pool.query({
      text: `UPDATE companies
             SET name = $1, location = $2, description = $3, updated_at = current_timestamp
             WHERE id = $4`,
      values: [name, location, description, id],
    });

    if (!result.rowCount) {
      throw new NotFoundError('Perusahaan tidak ditemukan');
    }
  }

  async deleteCompany(id) {
    const result = await this._pool.query({
      text: 'DELETE FROM companies WHERE id = $1',
      values: [id],
    });

    if (!result.rowCount) {
      throw new NotFoundError('Perusahaan tidak ditemukan');
    }
  }
}

module.exports = CompaniesService;
