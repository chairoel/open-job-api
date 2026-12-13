const { success } = require('../../utils/response');

class ProfileHandler {
  constructor(usersService, applicationsService, bookmarksService) {
    this._usersService = usersService;
    this._applicationsService = applicationsService;
    this._bookmarksService = bookmarksService;

    this.getProfileHandler = this.getProfileHandler.bind(this);
    this.getProfileApplicationsHandler = this.getProfileApplicationsHandler.bind(this);
    this.getProfileBookmarksHandler = this.getProfileBookmarksHandler.bind(this);
  }

  async getProfileHandler(req, res) {
    const user = await this._usersService.getUserById(req.auth.id);

    return success(res, { data: user });
  }

  async getProfileApplicationsHandler(req, res) {
    const applications = await this._applicationsService.getApplicationsByUserId(req.auth.id);

    return success(res, { data: { applications } });
  }

  async getProfileBookmarksHandler(req, res) {
    const bookmarks = await this._bookmarksService.getBookmarksByUserId(req.auth.id);

    return success(res, { data: { bookmarks } });
  }
}

module.exports = ProfileHandler;
