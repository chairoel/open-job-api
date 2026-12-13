const { success } = require('./response');

const cachedResponse = async (res, cacheService, key, load) => {
  const cached = await cacheService.get(key);

  if (cached !== null) {
    res.set('X-Data-Source', 'cache');
    return success(res, { data: cached });
  }

  const data = await load();
  await cacheService.set(key, data);
  res.set('X-Data-Source', 'database');

  return success(res, { data });
};

module.exports = cachedResponse;
