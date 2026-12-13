const { success } = require('../../utils/response');

class UsersHandler {
  constructor(service) {
    this._service = service;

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
    const user = await this._service.getUserById(req.params.id);

    return success(res, { data: user });
  }
}

module.exports = UsersHandler;
