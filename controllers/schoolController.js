const { validationResult, matchedData } = require('express-validator');
const schoolModel = require('../models/schoolModel');

const generateSchoolCode = async () => {
    try {
        const schools = await schoolModel.generateSchoolCode();
        return schools;
    } catch (err) {
        throw err
    }
};



const getAllSchools = async (req, res) => {
    try {
        const schools = await schoolModel.getAllSchools();
        res.json(schools);
    } catch (err) {
        res.status(500).json({ message: 'Failed to fetch schools', error: err });
    }
};

const GetSchoolsByDistrictId = async (req, res) => {
    const data = matchedData(req)
    const { district_id } = data;
    try {
        const schools = await schoolModel.getSchoolsByDistrictId(district_id);
        // console.log(schools)
        return schools;
    } catch (err) {
        throw err;
    }
};

const getSchoolsByZoneId = async (zone_id) => {
    try {
        const schools = await schoolModel.getSchoolsByZoneId(zone_id);
        return schools;
    } catch (err) {
        throw err
    }
};

// const countAllSchools = async (req, res) => {
//     try {
//         const results = await schoolModel.countAllSchools();
//         res.json(results);
//     } catch (err) {
//         res.status(500).json({ message: 'Failed to fetch schools', error: err });
//     }
// };

// // Add this to schoolController.js
// const countDistrictSchools = async (districtId) => {
//     try {
//         const districtSchools = await schoolModel.countDistrictSchools(districtId);
//         return districtSchools;
//     } catch (err) {
//         throw new Error(`Failed to fetch schools: ${err.message}`);
//     }
// };

// const countSchoolUsers = async (school_id) => {
//     try {
//         const schoolUsers = await schoolModel.countSchoolUsers(school_id);
//         return schoolUsers;
//     } catch (err) {
//         throw new Error(`Failed to fetch school users: ${err.message}`);
//     }
// };

const getSchoolByCode = async (school_code) => {
    try {
        const results = await schoolModel.getSchoolsByCode(school_code)
        return results
    } catch (err) {
        // console.log(err)
        throw err;
    }
}

// const getSchoolById = async (req, res) => {
//     try {
//         const data = matchedData(req)
//         const { id } = data
//         const school = await schoolModel.getSchoolById(id);
//         if (!school) return res.status(404).json({ message: 'School not found test' });
//         res.json(school);
//     } catch (err) {
//         res.status(500).json({ message: 'Failed to fetch school details', error: err });
//     }
// };

const createSchool = async (school_name, school_code, district_id, zone_id) => {
    try {
        const results = await schoolModel.createSchool(school_name, school_code, district_id, zone_id);
        return results;
    } catch (err) {
        throw err;
    }
};

const createSchoolAdmin = async (school_id, user_id, connection) => {
    try {
        const results = await schoolModel.createSchoolAdmin(school_id, user_id, connection);
        return results
    } catch (err) {
        throw err;
    }
};

const schoolHeadTeacher = async (school_id) => {
    try {
        const results = await schoolModel.getSchoolHeadTeacher(school_id)
        return results;
    } catch (error) {
        // console.error('Error loading school headteacher', error);
        throw error;
    }
}

// const getSchoolHeadTeacherById = async (user_id) => {
//     try {
//         const results = await schoolModel.getSchoolHeadTeacherById(user_id)
//         return results;
//     } catch (error) {
//         // console.error('Error loading school headteacher', error);
//         throw error;
//     }
// }

// const updateSchool = async (school_id, school_code, school_name) => {
//     try {
//         return await schoolModel.updateSchool(school_id, school_code, school_name);
//     } catch (err) {
//         // console.log(err)
//         throw err;
//     }
// };

// const deleteSchool = async (req, res) => {
//     try {
//         const data = matchedData(req)
//         const { id } = data
//         await schoolModel.deleteSchool(id);
//         res.json({ message: 'School deleted successfully' });
//     } catch (err) {
//         res.status(500).json({ message: 'Failed to delete school', error: err });
//     }
// };

// const getSchoolPerformance = async (req, res) => {
//     try {
//         const data = matchedData(req)
//         const { id } = data
//         const performance = await schoolModel.getPerformanceBySchoolId(id);
//         res.json(performance);
//     } catch (err) {
//         res.status(500).json({ message: 'Failed to fetch performance', error: err });
//     } 
// };

// const importSchools = async (req, res) => {
//     try {
//         await schoolModel.importSchools(req.body.schools);
//         res.status(201).json({ message: 'Schools imported successfully' });
//     } catch (err) {
//         res.status(500).json({ message: 'Failed to import schools', error: err });
//     }
// };

// const lowPerformingSchools = async (district_id) => {
//     try {
//         const [results] = await schoolModel.lowPerformingSchools(district_id)
//         return results;
//     } catch (error) {
//         throw error
//     }
// }


// const dataIssues = async (district_id) => {
//     try {
//         const [results] = await schoolModel.dataIssues(district_id)
//         return results;
//     } catch (error) {
//         throw error
//     }
// }

// const dataIssuesBySchoolId = async (district_id, school_id) => {
//     try {
//         const [results] = await schoolModel.dataIssuesBySchoolId(district_id, school_id)
//         return results;
//     } catch (error) {
//         throw error
//     }
// }

// const getSchoolUserById = async (user_id) => {
//     try {
//         const [results] = await schoolModel.getSchoolUserById(user_id)
//         return results;
//     } catch (error) {
//         throw error
//     }
// }
 
module.exports = {
    // saveObservation,
    // createMonitoring,
    // getAllSchools,
    // GetSchoolsByDistrictId,
    // getSchoolById,
    // countAllSchools,
    // countDistrictSchools,
    // countSchoolUsers,
    generateSchoolCode,
    // getSchoolCountByDistrict,
    createSchool,
    // updateSchool,
    // deleteSchool,
    // getSchoolPerformance,
    // importSchools,
    // lowPerformingSchools,
    // dataIssues,
    // dataIssuesBySchoolId,
    getSchoolsByZoneId,
    // getSchoolUserById,
    schoolHeadTeacher,
    // getSchoolHeadTeacherById,
    createSchoolAdmin,
    getSchoolByCode
};
