const { success } = require('../../utils/response');

class ApplicationsHandler {
  constructor(service) {
    this._service = service;

    this.postApplicationHandler = this.postApplicationHandler.bind(this);
    this.getApplicationsHandler = this.getApplicationsHandler.bind(this);
    this.getApplicationByIdHandler = this.getApplicationByIdHandler.bind(this);
    this.getApplicationsByUserHandler = this.getApplicationsByUserHandler.bind(this);
    this.getApplicationsByJobHandler = this.getApplicationsByJobHandler.bind(this);
    this.putApplicationHandler = this.putApplicationHandler.bind(this);
    this.deleteApplicationHandler = this.deleteApplicationHandler.bind(this);
  }

  async postApplicationHandler(req, res) {
    const id = await this._service.addApplication(req.body);

    return success(res, {
      statusCode: 201,
      data: { id },
    });
  }

  async getApplicationsHandler(req, res) {
    const applications = await this._service.getApplications();

    return success(res, { data: { applications } });
  }

  async getApplicationsByUserHandler(req, res) {
    const applications = await this._service.getApplicationsByUserId(req.params.userId);

    return success(res, { data: { applications } });
  }

  async getApplicationsByJobHandler(req, res) {
    const applications = await this._service.getApplicationsByJobId(req.params.jobId);

    return success(res, { data: { applications } });
  }

  async getApplicationByIdHandler(req, res) {
    const application = await this._service.getApplicationById(req.params.id);

    return success(res, { data: application });
  }

  async putApplicationHandler(req, res) {
    await this._service.editApplication(req.params.id, req.body);

    return success(res, { message: 'Lamaran berhasil diperbarui' });
  }

  async deleteApplicationHandler(req, res) {
    await this._service.deleteApplication(req.params.id);

    return success(res, { message: 'Lamaran berhasil dihapus' });
  }
}

module.exports = ApplicationsHandler;
