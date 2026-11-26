const bcrypt = require('bcryptjs');
const User = require('../models/userModel');
// const Province = require('../models/provinceModel');
// const District = require('../models/districtModel');
const Role = require('../models/roleModel');
// const { matchedData } = require('express-validator');
// require('dotenv').config();

 
// show Registration form
exports.showRegistrationForm = async (req, res) => {
    try {
        const userRoles = await Role.getUserRoles();
        if (userRoles && userRoles.length > 0) { 
            return res.render('./users/register', {
                title: 'User Registration',
                user_id: req.user.user_id,
                user_role_name: req.user.role_name,
                userRoles,
                oldData: req.oldData || {},
                errors: req.errors || []        // <-- Optional
            });
        } else {
            return res.status(404).json({ message: 'User roles not found' });
        }

    } catch (err) {
        console.error('Error loading registration form:', err);
        return res.status(500).json({ message: 'Error fetching registration data. Please try again.', error: err });
    }
};

// Register new user
exports.registerUser = async (final_fname, final_lname, gender, username, email, password, roleId, finalProvinceId, finalDistrictId, finalZoneId, finalSchoolId, connection) => {
    try {
        const hashedPassword = await bcrypt.hash(password, 10);
        const results = await User.createUser(final_fname, final_lname, gender, username, email, hashedPassword, roleId, finalProvinceId, finalDistrictId, finalZoneId, finalSchoolId, connection);
        return results
    } catch (err) {
        // console.error('Registration error:', err);
        throw err;
    }
};



// Get user by ID
exports.getUserById = async (id) => {
    try {
        const user = await User.getUserById(id);
        if (!user) throw new Error('User not found');
        return user;
    } catch (err) {
        throw err;
    }
};

// // Get user by ID
// exports.getDistrictUsersById = async (user_id) => {
//     try {
//         const user = await User.getDistrictUserById(user_id);
//         if (!user) throw new Error('User not found');
//         return user;
//     } catch (err) {
//         throw err;
//     }
// };

exports.findByUsername = async (username) => {
    try {
        const user = await User.findByUsername(username);
        return user;
    } catch (err) {
        throw err;
    }
};

// exports.getUsersBySchoolId = async (req, res) => {
//     const data = matchedData(req)
//     const { school_id } = data;
//     try {
//         const user = await User.getUsersBySchoolId(school_id);
//         res.json(user);
//     } catch (err) {
//         res.status(500).json({ message: 'Error fetching school users', error: err });
//     }
// };




// // Get user by ID
// exports.getUserByEmail = async (req, res) => {
//     const data =  matchedData(req)
//     const { email } = data;
//     try {
//         const [user] = await User.getUserByEmail(email);

//         if (!user) return res.status(404).json({ message: 'User not found' });
//         res.json(user[0]);
//     } catch (err) {
//         res.status(500).json({ message: 'Error fetching user', error: err });
//     }
// };

// Get user by Email
exports.findUserByEmail = async (email) => {
    try {
        const user = await User.findUserByEmail(email);
        return user;
    } catch (err) {
        throw err;
    }
};

// Get user by ID or Email
exports.search = async (req, res) => {
    const data = matchedData(req)
    const { id } = data;
    try {
        const user = await User.getUserById(id);
        res.json(user);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching user', error });
    }
};

// exports.getUsersByDistrictIdAndProvinceId = async (district_id, province_id) => {
//     try {
//         const [users] = await UserModel.getUserByDistrictIdAndProvinceId(district_id, province_id);
//         return users;
//     } catch (error) {
//         // console.error('Error fetching users:', error);
//         throw error;
//     }
// };


// // Update user
// exports.updateUser = async (req, res) => {
//     const idData = matchMedia(req, {location: query})
//     const data = matchMedia(req, {location: param})
//     const { id } = idData;
//     const { fname, lname, email, password, role, school_id } = data;

//     try {
//         const hashedPassword = password ? await bcrypt.hash(password, 10) : null;
//         await User.updateUser(id, fname, lname, email, hashedPassword, role, school_id);
//         res.json({ message: 'User updated successfully' });
//     } catch (err) {
//         res.status(500).json({ message: 'Error updating user', error: err });
//     }
// };

// // Delete user
// exports.deleteUser = async (req, res) => {
//     const data = matchedData(req)
//     const { id } = data;
//     try {
//         await User.deleteUser(id);
//         res.json({ message: 'User deleted successfully' });
//     } catch (err) {
//         res.status(500).json({ message: 'Error deleting user', error: err });
//     }
// };

const HIERARCHY = {
    'SYSTEM': ['Super Admin'],
    'PROVINCIAL': ['Provincial Admin', 'SESO', 'PESO'],
    'DISTRICT': ['District Admin', 'DESO', 'ESO GI', 'ESO ODL'],
    'SCHOOL': ['School Admin', 'Teacher', 'HOD']
};


exports.listUsers = async (req, res) => {
    try {
        const user = req.user;
        const roleName = user.role_name; // or category_name if that's what you use

        let province_id = null;
        let district_id = null;
        let school_id = null;

        if (HIERARCHY['SYSTEM'].includes(roleName)) {
            // No filters - see all
        } else if (HIERARCHY['PROVINCIAL'].includes(roleName)) {
            province_id = user.province_id;
        } else if (HIERARCHY['DISTRICT'].includes(roleName)) {
            province_id = user.province_id;   // usually district users know their province
            district_id = user.district_id;
        } else if (HIERARCHY['SCHOOL'].includes(roleName)) {
            province_id = user.province_id;
            district_id = user.district_id;
            school_id = user.school_id;
        } else {
            return res.status(403).json({ message: 'Unauthorized to view users' });
        }

        const users = await User.listUsers(province_id, district_id, school_id);
        res.json(users);

    } catch (err) {
        // console.error('Error listing users:', err);
        res.status(500).json({ message: 'Error retrieving users' });
    }
};
