const validator = require("validator");

const ValidateSignUpData = (req) => {
  const { firstName, lastName, emailId, password } = req.body;

  if (!firstName || !lastName) {
    throw new Error("Name is not valid");
  } else if (!validator.isEmail(emailId)) {
    throw new Error("Email is not Valid");
  } 
  // else if (!validator.isStrongPassword(password)) {
  //   throw new Error("Please enter a strong password");
  // }
};

const validateEditProfileData = (req) => {
  const allowedEditfields = [
    "firstName",
    "lastName",
    "photoUrl",
    "gender",
    "age",
    "about",
    "skills",
  ];

  const isEditAllowed = Object.keys(req.body).every((field) =>
    allowedEditfields.includes(field),
  );
  return isEditAllowed;
};

module.exports = { ValidateSignUpData, validateEditProfileData };
