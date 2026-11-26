const Performance = require('../models/performanceModel');

exports.getAverageBySchool = async (req, res) => {
  try {
    const { schoolId } = req.params;
    const data = await Performance.getAverageBySchool(schoolId);
    res.json(data);
  } catch (error) {
    // console.error('Error getting average by school:', error);
    res.status(500).json({ error: 'Internal Server Error' }); 
  }
};

exports.getTrendBySchool = async (req, res) => {
  try {
    const { schoolId } = req.params;
    const data = await Performance.getTrendBySchool(schoolId);
    res.json(data);
  } catch (error) {
    // console.error('Error getting trend by school:', error);
    res.status(500).json({ error: 'Internal Server Error' });
  }
};

exports.getTopPerformers = async (req, res) => {
  try {
    const { schoolId } = req.params;
    const { limit = 5 } = req.query;
    const data = await Performance.getTopPerformers(schoolId, parseInt(limit));
    res.json(data);
  } catch (error) {
    // console.error('Error getting top performers:', error);
    res.status(500).json({ error: 'Internal Server Error' });
  }
};

exports.getDistrictPerformance = async (req, res) => {
  try {
    const data = await Performance.getDistrictPerformance();
    res.json(data);
  } catch (error) {
    // console.error('Error getting district performance:', error);
    res.status(500).json({ error: 'Internal Server Error' });
  }
};

exports.getOverallSubjectPerformance = async (req, res) => {
  try {
    const data = await Performance.getOverallSubjectPerformance();
    res.json(data);
  } catch (error) {
    // console.error('Error getting overall subject performance:', error);
    res.status(500).json({ error: 'Internal Server Error' });
  }
};

exports.getFilteredPerformance = async (req, res) => {
    try {
      const { schoolId } = req.params;
      const { term, year } = req.query;
  
      const data = await Performance.getFilteredPerformance(schoolId, term, year);
      res.json(data);
    } catch (error) {
      // console.error('Error fetching filtered performance:', error);
      res.status(500).json({ error: 'Internal Server Error' });
    }
  };
  