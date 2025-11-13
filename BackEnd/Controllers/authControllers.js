import db from "../config/database.js";
import bcrypt from "bcrypt";
import { v4 as uuidv4 } from 'uuid';
import jwt from "jsonwebtoken";
import {emailRegex } from "../utils/constants.js";

export const Register = async (req,res)=>{
  try{
    const {full_name, email, password, role} = req.body;

     if (!password || password.length < 6)
    return res.status(406).json({ message: "Password must be at least 6 characters" });

     if (!emailRegex.test(email))
    return res.status(406).json({ message: "Invalid email format" });

     if(!role)
      return res.status(406).json({message:"Must defined role!."});

    const checkUserRegistration = await db.query("SELECT email FROM users WHERE email = $1;",[email]);

    if(checkUserRegistration.rows.length > 0 ){
      return res.status(406).json({message:"Email already exists. Try login!"});
    }

    const generateUserId  = uuidv4();

    const hashedUserPassword = await bcrypt.hash(password, Number(process.env.SALTROUNDS || 10));

    await db.query("INSERT INTO users(user_id, full_name, email, password, role, refresh_token) VALUES($1, $2, $3, $4, $5, null);",[generateUserId, full_name, email,  hashedUserPassword, role]);

    return res.status(200).json({message:"Account Created Successfully, Try Login!"});

  }
  catch(err){
    console.log("Issue to create account!",err);
    return res.status(500).json({message:"Issue to create account!,Please wait and try again."});
  }
}

export const Login  = async (req,res)=>{
  try{
    const {email, password} = req.body;

    if(!email && !password){
      return res.status(406).json({message:"Email and Password are required!"});
    }

    const checkUser = await db.query("SELECT user_id, email, password, role FROM users WHERE email = $1;",[email]);

    if(checkUser.rows.length === 0){
      return res.status(404).json({message:"Account doesn't exist, Create new Account!"});
    }

    const [{user_id, email: userEmail, password: userStoredPassword, role }] = checkUser.rows;

    const validPassword = await bcrypt.compare(password, userStoredPassword);

    if(!validPassword){
      return res.status(406).json({message:"Incorrect Password!"});
    }

    const accessToken = jwt.sign(
      { user_id, email: userEmail, role },
      process.env.ACCESS_TOKEN_SECRET,
      { expiresIn: "10m" }
    );

    const refreshToken = jwt.sign(
      { user_id, email: userEmail, role },
      process.env.REFRESH_TOKEN_SECRET,
      { expiresIn: "7d" }
    );

    // Save refresh token in DB
    await db.query("UPDATE users SET refresh_token = $1 WHERE user_id = $2;", [
      refreshToken,
      user_id,
    ]);

    // Send as cookies
    res.cookie("accessToken", accessToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: process.env.NODE_ENV === "production" ? "None" : "Lax",
      maxAge: 10 * 60 * 1000, // 10 minutes
    });

    res.cookie("refreshToken", refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: process.env.NODE_ENV === "production" ? "None" : "Lax",
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    });


    return res.status(200).json({
      message:"Logged in Successfully."
    });
  }
  catch(err){
    console.log("Issue while login:",err);
    return res.status(500).json({message:"Server Issue, Please try again later."});
  }
}

export const LogOut = async (req, res) => {
  try {
    const { refreshToken } = req.cookies;
    if (refreshToken) {
      const decoded = jwt.decode(refreshToken);
      if (decoded?.user_id) {
        await db.query("UPDATE users SET refresh_token = NULL WHERE user_id = $1;", [
          decoded.user_id,
        ]);
      }
    }

    // Clear cookies
    res.clearCookie("accessToken");
    res.clearCookie("refreshToken");

    return res.status(200).json({ message: "Logged out successfully." });
  } catch (err) {
    console.error("Logout error:", err);
    res.status(500).json({ message: "Error during logout." });
  }
};



export const RefreshAccessToken = async (req, res) => {
  const { refreshToken } = req.cookies;
  
  if (!refreshToken) return res.status(401).json({ message: "No refresh token" });

  // Verify token
  try {
    const decoded = jwt.verify(refreshToken, process.env.REFRESH_TOKEN_SECRET);

    // Check if token still valid in DB
    const result = await db.query("SELECT refresh_token FROM users WHERE user_id = $1;", [
      decoded.user_id,
    ]);

    if (result.rows.length === 0 || result.rows[0].refresh_token !== refreshToken) {
      return res.status(403).json({ message: "Invalid refresh token" });
    }

    // Generate new access token
    const newAccessToken = jwt.sign(
      { user_id: decoded.user_id, email: decoded.email, role: decoded.role },
      process.env.ACCESS_TOKEN_SECRET,
      { expiresIn: "10m" }
    );
  

    // Send new access token as cookie
    res.cookie("accessToken", newAccessToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: process.env.NODE_ENV === "production" ? "None" : "Lax",
      maxAge: 10 * 60 * 1000, // 10 minutes
    });

    return res.status(200).json({ message: "Access token refreshed." });
  } catch (err) {
    console.error("Error verifying refresh token:", err);
    return res.status(403).json({ message: "Invalid or expired refresh token" });
  }
};


export const isAuth = (req,res)=>{
  try{
    const token = req.cookies?.accessToken;

    if(!token) return res.status(404).json({message:"Token must!"});

    const decoded = jwt.verify(token, process.env.ACCESS_TOKEN_SECRET);

    const {user_id, email, role} = decoded;

    return res.status(202).json({
      message:"authorized",
      userData:{
        user_id, email, role
      }
    });

  }
  catch(err){
    console.log("issue in IsAuth api:",err);
    return res.status(403).json({message:"Unauthorized or invalid token"});
  }
}