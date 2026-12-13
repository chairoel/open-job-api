const { success } = require('../../utils/response');

class BookmarksHandler {
  constructor(service) {
    this._service = service;

    this.postBookmarkHandler = this.postBookmarkHandler.bind(this);
    this.getBookmarkByIdHandler = this.getBookmarkByIdHandler.bind(this);
    this.deleteBookmarkHandler = this.deleteBookmarkHandler.bind(this);
    this.getBookmarksHandler = this.getBookmarksHandler.bind(this);
  }

  async postBookmarkHandler(req, res) {
    const id = await this._service.addBookmark({
      userId: req.auth.id,
      jobId: req.params.jobId,
    });

    return success(res, {
      statusCode: 201,
      data: { id },
    });
  }

  async getBookmarkByIdHandler(req, res) {
    const bookmark = await this._service.getBookmarkById({
      id: req.params.id,
      jobId: req.params.jobId,
      userId: req.auth.id,
    });

    return success(res, { data: bookmark });
  }

  async deleteBookmarkHandler(req, res) {
    await this._service.deleteBookmarkByUserAndJob(req.auth.id, req.params.jobId);

    return success(res, { message: 'Bookmark berhasil dihapus' });
  }

  async getBookmarksHandler(req, res) {
    const bookmarks = await this._service.getBookmarksByUserId(req.auth.id);

    return success(res, { data: { bookmarks } });
  }
}

module.exports = BookmarksHandler;
