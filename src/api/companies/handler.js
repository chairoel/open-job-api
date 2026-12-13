const { success } = require('../../utils/response');
const cachedResponse = require('../../utils/cachedResponse');

class CompaniesHandler {
  constructor(service, cacheService) {
    this._service = service;
    this._cacheService = cacheService;

    this.postCompanyHandler = this.postCompanyHandler.bind(this);
    this.getCompaniesHandler = this.getCompaniesHandler.bind(this);
    this.getCompanyByIdHandler = this.getCompanyByIdHandler.bind(this);
    this.putCompanyHandler = this.putCompanyHandler.bind(this);
    this.deleteCompanyHandler = this.deleteCompanyHandler.bind(this);
  }

  async postCompanyHandler(req, res) {
    const id = await this._service.addCompany(req.body, req.auth.id);
    await this._cacheService.delete(this._cacheService.companyKey(id));

    return success(res, {
      statusCode: 201,
      data: { id },
    });
  }

  async getCompaniesHandler(req, res) {
    const companies = await this._service.getCompanies();

    return success(res, { data: { companies } });
  }

  async getCompanyByIdHandler(req, res) {
    const cacheKey = this._cacheService.companyKey(req.params.id);

    return cachedResponse(res, this._cacheService, cacheKey, () => (
      this._service.getCompanyById(req.params.id)
    ));
  }

  async putCompanyHandler(req, res) {
    await this._service.editCompany(req.params.id, req.body);
    await this._cacheService.delete(this._cacheService.companyKey(req.params.id));

    return success(res, { message: 'Perusahaan berhasil diperbarui' });
  }

  async deleteCompanyHandler(req, res) {
    await this._service.deleteCompany(req.params.id);
    await this._cacheService.delete(this._cacheService.companyKey(req.params.id));

    return success(res, { message: 'Perusahaan berhasil dihapus' });
  }
}

module.exports = CompaniesHandler;
