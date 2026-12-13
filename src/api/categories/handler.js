const { success } = require('../../utils/response');

class CategoriesHandler {
  constructor(service) {
    this._service = service;

    this.postCategoryHandler = this.postCategoryHandler.bind(this);
    this.getCategoriesHandler = this.getCategoriesHandler.bind(this);
    this.getCategoryByIdHandler = this.getCategoryByIdHandler.bind(this);
    this.putCategoryHandler = this.putCategoryHandler.bind(this);
    this.deleteCategoryHandler = this.deleteCategoryHandler.bind(this);
  }

  async postCategoryHandler(req, res) {
    const id = await this._service.addCategory(req.body);

    return success(res, {
      statusCode: 201,
      data: { id },
    });
  }

  async getCategoriesHandler(req, res) {
    const categories = await this._service.getCategories();

    return success(res, { data: { categories } });
  }

  async getCategoryByIdHandler(req, res) {
    const category = await this._service.getCategoryById(req.params.id);

    return success(res, { data: category });
  }

  async putCategoryHandler(req, res) {
    await this._service.editCategory(req.params.id, req.body);

    return success(res, { message: 'Kategori berhasil diperbarui' });
  }

  async deleteCategoryHandler(req, res) {
    await this._service.deleteCategory(req.params.id);

    return success(res, { message: 'Kategori berhasil dihapus' });
  }
}

module.exports = CategoriesHandler;
