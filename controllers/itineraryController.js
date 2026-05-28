const Itinerary = require('../models/Itinerary');
const { Op } = require('sequelize');

const getAllItineraries = async (req, res, next) => {
  try {
    const itineraries = await Itinerary.findAll();
    res.json(itineraries);
  } catch (error) {
    next(error);
  }
};

const getItineraryBySlugOrId = async (req, res, next) => {
  try {
    const { idOrSlug } = req.params;
    const itinerary = await Itinerary.findOne({
      where: {
        [Op.or]: [
          { id: isNaN(idOrSlug) ? -1 : parseInt(idOrSlug) },
          { slug: idOrSlug }
        ]
      }
    });
    if (!itinerary) {
      return res.status(404).json({ message: 'Itinerary not found' });
    }
    res.json(itinerary);
  } catch (error) {
    next(error);
  }
};

const createItinerary = async (req, res, next) => {
  try {
    const newItinerary = await Itinerary.create(req.body);
    res.status(201).json(newItinerary);
  } catch (error) {
    next(error);
  }
};

const updateAllItineraries = async (req, res, next) => {
  try {
    const itinerariesData = Array.isArray(req.body) ? req.body : req.body.itineraries;
    if (!itinerariesData) {
      return res.status(400).json({ message: 'Invalid data format' });
    }

    for (const item of itinerariesData) {
      if (item.id) {
        await Itinerary.update(item, {
          where: { id: item.id }
        });
      } else {
        // For new items, ensure slug is unique
        if (!item.slug) {
          item.slug = item.title.toLowerCase().replace(/ /g, '-').replace(/[^\w-]+/g, '');
        }
        
        // Check if slug already exists
        const existing = await Itinerary.findOne({ where: { slug: item.slug } });
        if (existing) {
          item.slug = `${item.slug}-${Date.now()}`;
        }
        
        await Itinerary.create(item);
      }
    }

    res.json({ message: 'All itineraries updated successfully' });
  } catch (error) {
    console.error('Error in updateAllItineraries:', error);
    res.status(500).json({ message: error.message || 'Error updating itineraries' });
  }
};

const updateItinerary = async (req, res, next) => {
  try {
    const { id } = req.params;
    const [updatedCount] = await Itinerary.update(req.body, {
      where: { id }
    });
    if (updatedCount === 0) {
      return res.status(404).json({ message: 'Itinerary not found' });
    }
    const updatedItinerary = await Itinerary.findByPk(id);
    res.json(updatedItinerary);
  } catch (error) {
    next(error);
  }
};

const deleteItinerary = async (req, res, next) => {
  try {
    const { id } = req.params;
    const deletedCount = await Itinerary.destroy({
      where: { id }
    });
    if (deletedCount === 0) {
      return res.status(404).json({ message: 'Itinerary not found' });
    }
    res.json({ message: 'Itinerary deleted successfully' });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAllItineraries,
  getItineraryBySlugOrId,
  createItinerary,
  updateAllItineraries,
  updateItinerary,
  deleteItinerary
};
