import jwt from "jsonwebtoken";

const isAuth = async (req, res, next) => {
  try {
    let { token } = req.cookies;
    if (!token) {
      return res.status(400).json({ message: "user not approved" });
    }
    const verifiedToken = jwt.verify(token, process.env.JWT_SECRET);
    if (!verifiedToken) {
      return res
        .status(400)
        .json({ message: " user does not have a valid token " });
    }
    req.userId = verifiedToken.userId;
    next();
  } catch (err) {
    console.log("error in middleware", err);
  }
};

export default isAuth;
