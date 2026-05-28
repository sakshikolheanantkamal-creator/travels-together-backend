const fs = require('fs').promises;
const path = require('path');

class BaseModel {
  constructor(filename) {
    this.dataPath = path.join(__dirname, '../data', filename);
  }

  async getAll() {
    try {
      const data = await fs.readFile(this.dataPath, 'utf8');
      if (!data) return [];
      return JSON.parse(data);
    } catch (error) {
      if (error.code === 'ENOENT') {
        return [];
      }
      console.error(`Error reading ${this.dataPath}:`, error);
      return [];
    }
  }

  async find(predicate) {
    const items = await this.getAll();
    if (Array.isArray(items)) {
      return items.find(predicate);
    }
    // For cases like guides.json which has a "guides" property
    if (items.guides && Array.isArray(items.guides)) {
      return items.guides.find(predicate);
    }
    return null;
  }

  async save(data) {
    try {
      await fs.writeFile(this.dataPath, JSON.stringify(data, null, 2));
      return true;
    } catch (error) {
      console.error(`Error writing to ${this.dataPath}:`, error);
      throw new Error('Database write error');
    }
  }
}

module.exports = BaseModel;
