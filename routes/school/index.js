const curriculumAdminRoutes = require('./curriculumAdminRoutes');
const skillAdminRoutes = require('./skillAdminRoutes');
const itemAdminRoutes = require('./itemAdminRoutes');
const assessmentAdminRoutes = require('./assessmentAdminRoutes');
const curriculumPublicRoutes = require('./curriculumPublicRoutes');

module.exports = {
  admin: curriculumAdminRoutes,
  skillAdmin: skillAdminRoutes,
  itemAdmin: itemAdminRoutes,
  assessmentAdmin: assessmentAdminRoutes,
  public: curriculumPublicRoutes,
};
