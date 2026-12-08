const authService = require("../services/authService");

const cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax",
  maxAge: 7 * 24 * 60 * 60 * 1000,
  path: "/",
};

const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        message: "Email et mot de passe obligatoires",
      });
    }

    const result = await authService.loginUser(email, password);

    res.cookie("token", result.token, cookieOptions);

    return res.status(200).json({
      message: "Connexion reussie",
      user: result.user,
    });
  } catch (error) {
    res.status(401).json({
      message: error.message,
    });
  }

  console.error("Erreur login :", error);

  return res.status(500).json({
    message: "Erreur serveur",
  });
};

const logout = async (req, res) => {
  res.clearCookie("token", cookieOptions);

  return res.status(200).json({
    message: "Deconnexion reussie",
  });
};

const getMe = async (req, res) => {
  try {
    const user = await authService.getCurrentUser(req.user.id);

    return res.status(200).json({ user });
  } catch (error) {
    res.status(404).json({
      message: error.message
    });

    console.error("Erreur getMe :", error);

    return res.status(500).json({
      message: "Erreur serveur",
    });
  }
};

module.exports = {
  login,
  logout,
  getMe,
};
