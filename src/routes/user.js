const express = require("express");
const userRouter = express.Router();
const { userAuth } = require("../middleware/auth");
const ConnectionRequest = require("../models/connectionRequest");
const { populate } = require("../models/user");
const User = require("../models/user");

userRouter.get("/user/request/received", userAuth, async (req, res) => {
  try {
    const loggedInUser = req.user;
    const connectionRequest = await ConnectionRequest.find({
      toUserId: loggedInUser._id,
      status: "interested",
    }).populate("fromUserId", [
      "firstName",
      "lastName",
      "photoUrl",
      "age",
      "about",
      "gender",
    ]);

    return res.status(200).json({
      message: "success",
      data: connectionRequest,
    });
  } catch (error) {
    return res.status(400).json({ message: error });
  }
});

userRouter.get("/user/connections", userAuth, async (req, res) => {
  try {
    const loggedInUser = req.user;

    const connectionRequests = await ConnectionRequest.find({
      $or: [
        { fromUserId: loggedInUser._id, status: "accepted" },
        { toUserId: loggedInUser._id, status: "accepted" },
      ],
    })
      .populate("fromUserId", ["firstName", "lastName", "photoUrl", "about"])
      .populate("toUserId", ["firstName", "lastName", "photoUrl", "about"]);
    const data = connectionRequests.map((row) => {
      if (loggedInUser._id.equals(row.fromUserId._id)) {
        return row.toUserId;
      }
      return row.fromUserId;
    });
    return res.status(200).json({ message: "sucess", data });
  } catch (error) {
    return res.status(400).json({ message: error });
  }
});

userRouter.get("/feed", userAuth, async (req, res) => {
  try {
    const loggedInUser = req.user;

    const page = parseInt(req.query.page) || 1;
    let limit = parseInt(req.query.limit) || 10;
    limit = limit <= 50 ? limit : 50;
    const skip = (page - 1) * limit;

    const connectionRequest = await ConnectionRequest.find({
      $or: [{ fromUserId: loggedInUser._id }, { toUserId: loggedInUser._id }],
    }).select("fromUserId toUserId");

    const hideUsersFromFeed = new Set();
    connectionRequest.forEach((req) => {
      hideUsersFromFeed.add(req.fromUserId.toString());
      hideUsersFromFeed.add(req.toUserId.toString());
    });

    // console.log({ hideUsersFrom  Feed });

    const users = await User.find({
      $and: [
        { _id: { $nin: Array.from(hideUsersFromFeed) } },
        { _id: { $ne: loggedInUser._id } },
      ],
    })
      .select("firstName lastName skills age about gender photoUrl")
      .skip(skip)
      .limit(limit);

    res.status(200).json({ data: users });
  } catch (error) {
    res.status(400).json({ message: error });
  }
});

module.exports = userRouter;
