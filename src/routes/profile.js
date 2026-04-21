const express = require("express");
const { userAuth } = require("../middleware/auth");
const { validateEditProfileData } = require("../utils/validation");
const User = require("../models/user");
const bcrypt = require("bcrypt");

const profileRouter = express.Router();

profileRouter.patch("/userupdate/:userId", async (req, res) => {
  const userId = req.params.userId;
  const data = req.body;
  try {
    const ALLOWED_UPDATES = ["photoUrl", "about", "age", "gender", "skills"];
    const isUpdateAllowed = Object.keys(data).every((k) =>
      ALLOWED_UPDATES.includes(k),
    );
    if (!isUpdateAllowed) {
      throw new Error("update not allowed");
    }
    if (data?.skills?.length > 2) {
      throw new Error("skills max 2 allowed");
    }
    // const user = await User.findByIdAndDelete({ _id: userId });
    await User.findByIdAndUpdate({ _id: userId }, data);
    res.send("User Updated successfully");
  } catch (error) {
    res.status(400).send({ message: error.message });
  }
});

profileRouter.delete("/user", async (req, res) => {
  const userId = req.body.userId;
  try {
    // const user = await User.findByIdAndDelete({ _id: userId });
    const user = await User.findByIdAndDelete(userId);
    console.log(user);
    res.send(user);
  } catch (error) {
    res.status(400).send(error);
  }
});

profileRouter.get("/profile/view", userAuth, async (req, res) => {
  try {
    const user = req.user;
    res.status(200).json({ message: "sucess", data: user });
  } catch (error) {
    res.status(403).send("err " + error);
  }
});

profileRouter.patch("/profile/edit", userAuth, async (req, res) => {
  try {
    if (!validateEditProfileData(req)) {
      throw new Error("Invalid Edit Request");
    }

    const loggedInUser = req.user;

    Object.keys(req.body).forEach((key) => (loggedInUser[key] = req.body[key]));
    await loggedInUser.save();

    res.status(200).json({
      message: `${loggedInUser.firstName}, your profile updated sucessfully`,
      data: loggedInUser,
    });
  } catch (err) {
    res.status(400).json({
      message: err.message,
    });
  }
});

profileRouter.patch("/profile/password", userAuth, async (req, res) => {
  try {
    const loggedInUser = req.user;
    const passwordHash = await bcrypt.hash(req.body.password, 10);

    Object.keys(req.body).forEach((key) => {
      if (key === "password") {
        loggedInUser[key] = passwordHash;
      } else {
        loggedInUser[key] = req.body[key];
      }
    });
    await loggedInUser.save();

    res.send(`${loggedInUser.firstName}, your password updated sucessfully`);
  } catch (err) {
    res.send("ERROR: " + err.message);
  }
});

module.exports = profileRouter;
