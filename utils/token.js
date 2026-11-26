const crypto = require("crypto");

exports.generateToken = () => {
  return crypto.randomBytes(64).toString("hex");
};
