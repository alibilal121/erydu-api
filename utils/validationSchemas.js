const { body } = require('express-validator');

exports.registerSchema = [
  body('username').isLength({ min: 3 }).trim().escape(),
  body('email').isEmail().normalizeEmail(),
  body('password').isLength({ min: 6 })
];

exports.loginSchema = [
  body('email').isEmail().normalizeEmail(),
  body('password').notEmpty()
];

exports.submitWidgetSchema = [
  body('widget_id').isLength({ min: 3 }).trim(),
  body('name').isLength({ min: 2 }).trim(),
  body('bundle_url').isURL(),
  body('description').optional().trim(),
  body('config_schema').optional().isObject()
];

exports.syncPointsSchema = [
  body('date').isISO8601().toDate(),
  body('points').isInt({ min: 0 }),
  body('details').optional().isObject()
];
