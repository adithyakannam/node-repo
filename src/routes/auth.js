const express = require("express");
const { ValidateSignUpData } = require("../utils/validation");
const bcrypt = require("bcrypt");
const User = require("../models/user");
const authRouter = express.Router();

authRouter.post("/signup", async (req, res) => {
  try {
    ValidateSignUpData(req);

    const { firstName, lastName, emailId, age, gender, password } = req.body;
    const passwordHash = await bcrypt.hash(password, 10);
    // console.log(passwordHash);

    const user = new User({
      firstName,
      lastName,
      age,
      gender,
      emailId,
      password: passwordHash,
    });
    const result = await user.save();
    const token = await user.getJWT();

      console.log({ token });
      res.cookie("token", token);
    // console.log(result);
    res.status(201).json({ message: "success", data: result });
  } catch (err) {
    res.status(404).send("Error: " + err.message);
  }
});

authRouter.post("/login", async (req, res) => {
  try {
    const { emailId, password } = req.body;
    const user = await User.findOne({ emailId: emailId });

    if (!user) {
      throw new Error("Invalid Credentials");
    }
    const isPasswordValid = await user.validatePassword(password);
    if (isPasswordValid) {
      const token = await user.getJWT();

      console.log({ token });
      res.cookie("token", token);
      res.status(200).json({ message: "sucess", data: user });
    } else {
      throw new Error("Invalid Credentials");
    }
  } catch (err) {
    res.status(404).json({
      message: err.message,
    });
  }
});

authRouter.post("/logout", async (req, res) => {
  try {
    res
      .cookie("token", null, {
        maxAge: 0,
      })
      .json({ message: "user Logged out" });
  } catch (err) {
    res.status(400).json({
      message: err.message,
    });
  }
});

module.exports = authRouter;
