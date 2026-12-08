const User = require("../models/User");
const jwt = require("jsonwebtoken");

const loginUser = async (email, password) => {
  const user = await User.findOne({
    email: email.toLowerCase().trim(),
  }).select("+password");

  if (!user) {
    throw new Error("Email ou password Invalid");
  }

  const passwordCorrect = await user.comparerPassword(password);

  if (!passwordCorrect) {
    throw new Error("Email ou password Invalid");
  }

  const token = jwt.sign(
    {
      userId: user._id,
      role: user.role,
    },
    process.env.JWT_SECRET,
    {
      expiresIn: process.env.JWT_EXPIRES_IN || "7d",
    },
  );

  return {
    token,
    user: {
      id: user._id,
      nom: user.nom,
      email: user.email,
      role: user.role,
    },
  };
};

const getCurrentUser = async (userId) => {
  const user = await User.findById(userId);

  if (!user) {
    throw new Error("user not Found");
  }

  return {
    id: user._id,
    nom: user.nom,
    email: user.email,
    role: user.role,
  };
};

module.exports = {
  loginUser,
  getCurrentUser,
};
