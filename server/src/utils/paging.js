// Reads ?page= and ?limit= safely, with defaults and a maximum
const getPaging = (query) => {
  const page = Math.max(parseInt(query.page, 10) || 1, 1);
  const limit = Math.min(Math.max(parseInt(query.limit, 10) || 20, 1), 50);
  return { page, limit };
};

module.exports = getPaging;