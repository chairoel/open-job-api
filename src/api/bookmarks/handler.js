const { success } = require('../../utils/response');
const cachedResponse = require('../../utils/cachedResponse');

class BookmarksHandler {
  constructor(service, cacheService) {
    this._service = service;
    this._cacheService = cacheService;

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
    await this._cacheService.delete(this._cacheService.bookmarksKey(req.auth.id));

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
    await this._cacheService.delete(this._cacheService.bookmarksKey(req.auth.id));

    return success(res, { message: 'Bookmark berhasil dihapus' });
  }

  async getBookmarksHandler(req, res) {
    const cacheKey = this._cacheService.bookmarksKey(req.auth.id);

    return cachedResponse(res, this._cacheService, cacheKey, async () => ({
      bookmarks: await this._service.getBookmarkListByUserId(req.auth.id),
    }));
  }
}

module.exports = BookmarksHandler;
