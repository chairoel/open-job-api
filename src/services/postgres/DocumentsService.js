const { nanoid } = require('nanoid');
const pool = require('./pool');
const InvariantError = require('../../exceptions/InvariantError');
const NotFoundError = require('../../exceptions/NotFoundError');

const DOCUMENT_COLUMNS = 'id, filename, original_name, size, user_id';

class DocumentsService {
  constructor() {
    this._pool = pool;
  }

  async addDocument({
    filename, originalName, size, userId,
  }) {
    const id = `document-${nanoid(16)}`;
    const result = await this._pool.query({
      text: `INSERT INTO documents (id, filename, original_name, size, user_id)
             VALUES ($1, $2, $3, $4, $5)
             RETURNING id`,
      values: [id, filename, originalName, size, userId],
    });

    if (!result.rows.length) {
      throw new InvariantError('Dokumen gagal ditambahkan');
    }

    return {
      id: result.rows[0].id,
      filename,
      originalName,
      size,
    };
  }

  async getDocuments() {
    const result = await this._pool.query({
      text: `SELECT ${DOCUMENT_COLUMNS} FROM documents ORDER BY id ASC`,
    });

    return result.rows;
  }

  async getDocumentById(id) {
    const result = await this._pool.query({
      text: `SELECT ${DOCUMENT_COLUMNS} FROM documents WHERE id = $1`,
      values: [id],
    });

    if (!result.rows.length) {
      throw new NotFoundError('Dokumen tidak ditemukan');
    }

    return result.rows[0];
  }

  async deleteDocument(id) {
    const result = await this._pool.query({
      text: 'DELETE FROM documents WHERE id = $1',
      values: [id],
    });

    if (!result.rowCount) {
      throw new NotFoundError('Dokumen tidak ditemukan');
    }
  }
}

module.exports = DocumentsService;
