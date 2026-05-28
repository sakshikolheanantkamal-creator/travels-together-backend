const Content = require('../models/Content');

const getAbout = async (req, res, next) => {
  try {
    const content = await Content.findByPk('about');
    res.json(content ? content.data : {});
  } catch (error) {
    next(error);
  }
};

const updateAbout = async (req, res, next) => {
  try {
    await Content.upsert({
      key: 'about',
      data: req.body
    });
    res.json({ message: 'About content updated successfully', data: req.body });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAbout,
  updateAbout
};
