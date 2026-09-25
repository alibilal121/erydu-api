exports.getToday = () => {
  return new Date().toISOString().split('T')[0];
};

exports.generateId = (prefix = '') => {
  return prefix + Date.now().toString(36) + Math.random().toString(36).substr(2, 5);
};
