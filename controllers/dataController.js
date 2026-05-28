const Content = require('../models/Content');

const getDataController = (key) => {
  return async (req, res, next) => {
    try {
      const content = await Content.findByPk(key);
      res.json(content ? content.data : {});
    } catch (error) {
      next(error);
    }
  };
};

const updateDataController = (key) => {
  return async (req, res, next) => {
    try {
      await Content.upsert({
        key,
        data: req.body
      });
      res.json({ message: `${key} updated successfully`, data: req.body });
    } catch (error) {
      next(error);
    }
  };
};

module.exports = {
  getDataController,
  updateDataController
};
