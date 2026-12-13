const { success } = require('../../utils/response');
const cachedResponse = require('../../utils/cachedResponse');

class ApplicationsHandler {
  constructor(service, cacheService, producer) {
    this._service = service;
    this._cacheService = cacheService;
    this._producer = producer;

    this.postApplicationHandler = this.postApplicationHandler.bind(this);
    this.getApplicationsHandler = this.getApplicationsHandler.bind(this);
    this.getApplicationByIdHandler = this.getApplicationByIdHandler.bind(this);
    this.getApplicationsByUserHandler = this.getApplicationsByUserHandler.bind(this);
    this.getApplicationsByJobHandler = this.getApplicationsByJobHandler.bind(this);
    this.putApplicationHandler = this.putApplicationHandler.bind(this);
    this.deleteApplicationHandler = this.deleteApplicationHandler.bind(this);
  }

  async postApplicationHandler(req, res) {
    const application = await this._service.addApplication(req.body);
    await this._cacheService.delete(
      this._cacheService.applicationsByUserKey(application.user_id),
      this._cacheService.applicationsByJobKey(application.job_id),
    );
    await this._producer.publishApplicationCreated(application.id);

    return success(res, {
      statusCode: 201,
      data: {
        id: application.id,
        user_id: application.user_id,
        job_id: application.job_id,
        status: application.status,
      },
    });
  }

  async getApplicationsHandler(req, res) {
    const applications = await this._service.getApplications();

    return success(res, { data: { applications } });
  }

  async getApplicationsByUserHandler(req, res) {
    const cacheKey = this._cacheService.applicationsByUserKey(req.params.userId);

    return cachedResponse(res, this._cacheService, cacheKey, async () => ({
      applications: await this._service.getApplicationsByUserId(req.params.userId),
    }));
  }

  async getApplicationsByJobHandler(req, res) {
    const cacheKey = this._cacheService.applicationsByJobKey(req.params.jobId);

    return cachedResponse(res, this._cacheService, cacheKey, async () => ({
      applications: await this._service.getApplicationsByJobId(req.params.jobId),
    }));
  }

  async getApplicationByIdHandler(req, res) {
    const cacheKey = this._cacheService.applicationKey(req.params.id);

    return cachedResponse(res, this._cacheService, cacheKey, () => (
      this._service.getApplicationById(req.params.id)
    ));
  }

  async _forgetApplication(application) {
    await this._cacheService.delete(
      this._cacheService.applicationKey(application.id),
      this._cacheService.applicationsByUserKey(application.user_id),
      this._cacheService.applicationsByJobKey(application.job_id),
    );
  }

  async putApplicationHandler(req, res) {
    const current = await this._service.getApplicationById(req.params.id);
    await this._service.editApplication(req.params.id, req.body);
    await this._forgetApplication(current);

    return success(res, { message: 'Lamaran berhasil diperbarui' });
  }

  async deleteApplicationHandler(req, res) {
    const current = await this._service.getApplicationById(req.params.id);
    await this._service.deleteApplication(req.params.id);
    await this._forgetApplication(current);

    return success(res, { message: 'Lamaran berhasil dihapus' });
  }
}

module.exports = ApplicationsHandler;
