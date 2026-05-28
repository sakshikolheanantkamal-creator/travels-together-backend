const Guide = require('../models/Guide');
const { Op } = require('sequelize');

const getAllGuides = async (req, res, next) => {
  try {
    const guides = await Guide.findAll();
    res.json(guides);
  } catch (error) {
    next(error);
  }
};

const getGuideBySlugOrId = async (req, res, next) => {
  try {
    const { idOrSlug } = req.params;
    const cleanIdOrSlug = idOrSlug.trim();
    
    const guide = await Guide.findOne({
      where: {
        [Op.or]: [
          { id: cleanIdOrSlug },
          // Use iLike for case-insensitive slug lookup
          { slug: { [Op.iLike]: cleanIdOrSlug } }
        ]
      }
    });
    
    if (!guide) {
      console.warn(`Guide lookup failed for: ${cleanIdOrSlug}`);
      return res.status(404).json({ message: 'Guide not found' });
    }
    res.json(guide);
  } catch (error) {
    next(error);
  }
};

const createGuide = async (req, res, next) => {
  try {
    const newGuide = await Guide.create({
      ...req.body,
      id: req.body.id || Date.now().toString()
    });
    res.status(201).json(newGuide);
  } catch (error) {
    next(error);
  }
};

const updateAllGuides = async (req, res, next) => {
  try {
    const guides = Array.isArray(req.body) ? req.body : req.body.guides;
    if (!guides) {
      return res.status(400).json({ message: 'Invalid data format' });
    }
    
    // For updateAll, we might want to truncate and bulk insert, 
    // but that's risky. Instead, let's update individually or use a transaction.
    // For simplicity in this migration:
    for (const guideData of guides) {
      await Guide.upsert(guideData);
    }
    
    res.json({ message: 'All guides updated successfully' });
  } catch (error) {
    next(error);
  }
};

const updateGuide = async (req, res, next) => {
  try {
    const { id } = req.params;
    const [updatedCount] = await Guide.update(req.body, {
      where: { id }
    });

    if (updatedCount === 0) {
      return res.status(404).json({ message: 'Guide not found' });
    }
    res.json({ message: 'Guide updated successfully' });
  } catch (error) {
    next(error);
  }
};

const deleteGuide = async (req, res, next) => {
  try {
    const { id } = req.params;
    const deletedCount = await Guide.destroy({
      where: { id }
    });

    if (deletedCount === 0) {
      return res.status(404).json({ message: 'Guide not found' });
    }
    res.json({ message: 'Guide deleted successfully' });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAllGuides,
  getGuideBySlugOrId,
  createGuide,
  updateAllGuides,
  updateGuide,
  deleteGuide
};
