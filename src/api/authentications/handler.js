const { success } = require('../../utils/response');

class AuthenticationsHandler {
  constructor(authenticationsService, usersService, tokenManager) {
    this._authenticationsService = authenticationsService;
    this._usersService = usersService;
    this._tokenManager = tokenManager;

    this.postAuthenticationHandler = this.postAuthenticationHandler.bind(this);
    this.putAuthenticationHandler = this.putAuthenticationHandler.bind(this);
    this.deleteAuthenticationHandler = this.deleteAuthenticationHandler.bind(this);
  }

  async postAuthenticationHandler(req, res) {
    const { email, password } = req.body;
    const id = await this._usersService.verifyUserCredential(email, password);

    const accessToken = this._tokenManager.generateAccessToken({ id });
    const refreshToken = this._tokenManager.generateRefreshToken({ id });
    await this._authenticationsService.addRefreshToken(refreshToken, id);

    return success(res, {
      data: {
        accessToken,
        refreshToken,
      },
    });
  }

  async putAuthenticationHandler(req, res) {
    const { refreshToken } = req.body;
    const { id } = this._tokenManager.verifyRefreshToken(refreshToken);
    await this._authenticationsService.verifyRefreshToken(refreshToken);

    const accessToken = this._tokenManager.generateAccessToken({ id });

    return success(res, {
      data: { accessToken },
    });
  }

  async deleteAuthenticationHandler(req, res) {
    const { refreshToken } = req.body;
    await this._authenticationsService.deleteRefreshToken(refreshToken);

    return success(res, {
      message: 'Refresh token berhasil dihapus',
    });
  }
}

module.exports = AuthenticationsHandler;
