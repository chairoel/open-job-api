const { success } = require('../../utils/response');
const cachedResponse = require('../../utils/cachedResponse');

class UsersHandler {
  constructor(service, cacheService) {
    this._service = service;
    this._cacheService = cacheService;

    this.postUserHandler = this.postUserHandler.bind(this);
    this.getUserByIdHandler = this.getUserByIdHandler.bind(this);
  }

  async postUserHandler(req, res) {
    const {
      name, email, password, role,
    } = req.body;
    const id = await this._service.addUser({
      name, email, password, role,
    });

    return success(res, {
      statusCode: 201,
      data: { id },
    });
  }

  async getUserByIdHandler(req, res) {
    const cacheKey = this._cacheService.userKey(req.params.id);

    return cachedResponse(res, this._cacheService, cacheKey, () => (
      this._service.getUserById(req.params.id)
    ));
  }
}

module.exports = UsersHandler;
