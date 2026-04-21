const mongoose = require("mongoose");

const connectDB = async () => {
  await mongoose.connect(
    "mongodb+srv://adithyakannam:IALV1YfIRhrDOdUb@adithya.q3bwzjt.mongodb.net/devTinder?retryWrites=true&w=majority"
  );
};


module.exports = connectDB; 
