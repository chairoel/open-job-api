const { success } = require('../../utils/response');

const readFilter = (value) => (typeof value === 'string' ? value : '');

class JobsHandler {
  constructor(service) {
    this._service = service;

    this.postJobHandler = this.postJobHandler.bind(this);
    this.getJobsHandler = this.getJobsHandler.bind(this);
    this.getJobByIdHandler = this.getJobByIdHandler.bind(this);
    this.getJobsByCompanyHandler = this.getJobsByCompanyHandler.bind(this);
    this.getJobsByCategoryHandler = this.getJobsByCategoryHandler.bind(this);
    this.putJobHandler = this.putJobHandler.bind(this);
    this.deleteJobHandler = this.deleteJobHandler.bind(this);
  }

  async postJobHandler(req, res) {
    const id = await this._service.addJob(req.body);

    return success(res, {
      statusCode: 201,
      data: { id },
    });
  }

  async getJobsHandler(req, res) {
    const jobs = await this._service.getJobs({
      title: readFilter(req.query.title),
      companyName: readFilter(req.query['company-name']),
    });

    return success(res, { data: { jobs } });
  }

  async getJobsByCompanyHandler(req, res) {
    const jobs = await this._service.getJobsByCompanyId(req.params.companyId);

    return success(res, { data: { jobs } });
  }

  async getJobsByCategoryHandler(req, res) {
    const jobs = await this._service.getJobsByCategoryId(req.params.categoryId);

    return success(res, { data: { jobs } });
  }

  async getJobByIdHandler(req, res) {
    const job = await this._service.getJobById(req.params.id);

    return success(res, { data: job });
  }

  async putJobHandler(req, res) {
    await this._service.editJob(req.params.id, req.body);

    return success(res, { message: 'Lowongan berhasil diperbarui' });
  }

  async deleteJobHandler(req, res) {
    await this._service.deleteJob(req.params.id);

    return success(res, { message: 'Lowongan berhasil dihapus' });
  }
}

module.exports = JobsHandler;
