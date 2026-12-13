const { createClient } = require('redis');

const CACHE_TTL_SECONDS = 3600;

class CacheService {
  constructor() {
    this._client = createClient({
      url: process.env.REDIS_HOST,
    });
    this._client.on('error', (error) => {
      console.error(error);
    });
    this._connecting = null;
  }

  companyKey(id) {
    return `companies:${id}`;
  }

  userKey(id) {
    return `users:${id}`;
  }

  applicationKey(id) {
    return `applications:${id}`;
  }

  applicationsByUserKey(userId) {
    return `applications:user:${userId}`;
  }

  applicationsByJobKey(jobId) {
    return `applications:job:${jobId}`;
  }

  bookmarksKey(userId) {
    return `bookmarks:${userId}`;
  }

  userKey(id) {
    return `users:${id}`;
  }

  applicationKey(id) {
    return `applications:${id}`;
  }

  applicationsByUserKey(userId) {
    return `applications:user:${userId}`;
  }

  applicationsByJobKey(jobId) {
    return `applications:job:${jobId}`;
  }

  bookmarksKey(userId) {
    return `bookmarks:${userId}`;
  }

  async connect() {
    if (this._client.isOpen) {
      return;
    }

    if (!this._connecting) {
      this._connecting = this._client.connect().catch((error) => {
        this._connecting = null;
        throw error;
      });
    }

    await this._connecting;
  }

  async get(key) {
    await this.connect();
    const raw = await this._client.get(key);

    if (raw === null) {
      return null;
    }

    return JSON.parse(raw);
  }

  async set(key, value) {
    await this.connect();
    await this._client.set(key, JSON.stringify(value), {
      EX: CACHE_TTL_SECONDS,
    });
  }

  async delete(...keys) {
    const names = keys.flat().filter(Boolean);

    if (names.length === 0) {
      return;
    }

    await this.connect();
    await this._client.del(names);
  }

  async deleteMany(keys) {
    await Promise.all(keys.map((key) => this.delete(key)));
  }

  async disconnect() {
    if (this._client.isOpen) {
      await this._client.quit();
    }
  }
}

module.exports = new CacheService();
