const UserSetting = require('../models/UserSetting');

exports.getSettings = async (req, res, next) => {
  try {
    const settings = await UserSetting.getAll(req.user.userId);
    res.json(settings);
  } catch (err) {
    next(err);
  }
};

exports.setSetting = async (req, res, next) => {
  try {
    const { key, value } = req.body;
    await UserSetting.set(req.user.userId, key, value);
    res.json({ message: 'Setting updated' });
  } catch (err) {
    next(err);
  }
};
