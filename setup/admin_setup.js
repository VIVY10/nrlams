require("dotenv").config();
const logger = require('../utils/logger');

const bcrypt = require("bcryptjs");
const readline = require("readline");
const db = require("../config/database");

const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
});

function askQuestion(question) {
    return new Promise(resolve => {
        rl.question(question, resolve);
    });
}

async function createFirstAdmin() {
    let connection;

    try {
        connection = await db.getConnection();

        // Check whether any user already exists
        const [users] = await connection.execute(
            "SELECT user_id FROM users LIMIT 1"
        );

        if (users.length > 0) {
            logger.log("info", "\nSetup blocked: Users already exist.");
            return;
        }

        const username = (await askQuestion("Admin username: ")).trim();

        const password = await askQuestion("Admin password: ");

        if (!username || password.length < 8) {
            throw new Error(
                "Username is required and password must have at least 8 characters."
            );
        }

        const confirmPassword = await askQuestion(
            "Confirm password: "
        );

        if (password !== confirmPassword) {
            throw new Error("Passwords do not match.");
        }

        const hashedPassword = await bcrypt.hash(password, 12);

        await connection.beginTransaction();

        // Recheck inside the transaction before inserting
        const [check] = await connection.execute(
            "SELECT user_id FROM users LIMIT 1 FOR UPDATE"
        );

        if (check.length > 0) {
            throw new Error("Another user has already been created.");
        }

        await connection.execute(
            `INSERT INTO users
                (fname, lname, gender, username, email, password, role_id)
             VALUES (?, ?, ?, ?, ?, ?, ?)`,
            ['vivy', 'mwila', 'M', 'admin', 'mwilavivy20@gmail.com', hashedPassword, 7]
        );

        await connection.commit();

        logger.log("info", "\nAdministrator account created successfully.");
        logger.log("info", "You can now log in to NRLAMS.");

    } catch (error) {
        if (connection) {
            await connection.rollback();
        }

        logger.log("error", error.message);

    } finally {
        if (connection) connection.release();

        rl.close();

        await db.end();
    }
}

createFirstAdmin();