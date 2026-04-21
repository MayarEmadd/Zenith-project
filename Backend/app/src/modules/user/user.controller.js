import { User } from "../../../DB/models/user.model.js";
import bcryptjs from "bcryptjs";
import jwt from "jsonwebtoken";
import { Token } from "../../../DB/models/token.model.js";
import { sendEmails, getActivationEmailHtml } from "../../utils/sendEmails.js";
import { readFileSync } from "fs";
import { fileURLToPath } from "url";
import { dirname, join } from "path";

import randomstring from "randomstring";

const __dirname = dirname(fileURLToPath(import.meta.url));

export const signup = async (req, res, next) => {
  const { userName, email, password, age, confirmPass, gender, phone } =
    req.body;

  const existingEmail = await User.findOne({ email });
  if (existingEmail)
    return next(new Error("This email is already registered", { cause: 400 }));

  // hashing password
  const hashPassword = bcryptjs.hashSync(
    req.body.password,
    parseInt(process.env.SALT_ROUND),
  );
  // req.body.password = hashPassword;

  // create user
  const user = await User.create({ ...req.body, password: hashPassword }); // isConfirmed : false

  user.activationExpires = new Date(Date.now() + 10 * 60 * 1000); // 10 min
  await user.save();

  // token
  const token = jwt.sign({ email: user.email }, process.env.SECRET_KEY, {
    expiresIn: "10m",
  });

  const activationLink = `http://localhost:3000/user/activate/${token}`;
  const html = getActivationEmailHtml(activationLink, user.userName);

  // send email
  try {
    const messageSent = await sendEmails({
      to: user.email,
      subject: "Account activation",
      html,
    });
    
    if (!messageSent) {
      await User.findByIdAndDelete(user._id);
      return next(new Error("Failed to send activation email. Please try again.", { cause: 400 }));
    }
  } catch (error) {
    await User.findByIdAndDelete(user._id);
    return next(new Error("Email service is currently unavailable. " + error.message, { cause: 500 }));
  }

  return res.status(200).json({
    success: true,
    msg: "User created successfully. Please check your email to verify your account.",
  });
};

export const login = async (req, res, next) => {
  // check user
  const user = await User.findOne({ email: req.body.email });
  if (!user) return next(new Error("User not found", { cause: 404 }));

  // check password
  const match = bcryptjs.compareSync(req.body.password, user.password);
  if (!match) return next(new Error("Incorrect password", { cause: 400 }));

  // check activation of account
  if (!user.isConfirmed) {
    const newToken = jwt.sign({ email: user.email }, process.env.SECRET_KEY, {
      expiresIn: "10m",
    });
    user.activationExpires = new Date(Date.now() + 10 * 60 * 1000);
    await user.save();

    const activationLink = `http://localhost:3000/user/activate/${newToken}`;
    const html = getActivationEmailHtml(activationLink, user.userName);
    await sendEmails({ to: user.email, subject: "Account activation", html });

    return next(
      new Error(
        "Account not activated. A new activation email has been sent — check your inbox.",
        { cause: 403 },
      ),
    );
  }

  // Generate tokens
  const token = jwt.sign(
    { id: user._id, email: user.email, userName: user.userName },
    process.env.SECRET_KEY,
    { expiresIn: "30d" }
  );

  const refreshToken = jwt.sign(
    { id: user._id },
    process.env.SECRET_KEY,
    { expiresIn: "90d" }
  );

  // save token in DB
  await Token.create({ token, userId: user._id, type: "access" });
  await Token.create({ token: refreshToken, userId: user._id, type: "refresh" });

  return res.json({ 
    success: true, 
    results: { 
      token, 
      refreshToken, 
      user: {
        _id: user._id,
        userName: user.userName,
        email: user.email,
        gender: user.gender,
        phone: user.phone,
        age: user.age
      }
    } 
  });
};

export const changePassword = async (req, res, next) => {
  // data
  const { oldPass, newPass, confirmPass } = req.body;

  // check password
  if (newPass != confirmPass)
    return next(new Error("Password must match", { cause: 400 }));

  // Compare old , new password
  const compare = bcryptjs.compareSync(oldPass, req.user.password);
  if (!compare)
    return next(
      new Error("New password not match old password ", { cause: 400 }),
    );

  // Hashing new password
  const hashPassword = bcryptjs.hashSync(
    newPass,
    parseInt(process.env.SALT_ROUND),
  );

  await User.findByIdAndUpdate(req.user._id, { password: hashPassword });

  return res
    .status(200)
    .json({ success: true, msg: "Password changed successfully" });
};

export const update = async (req, res, next) => {
  const { userName, phone, age, email } = req.body;

  const updateFields = {};
  if (userName) updateFields.userName = userName;
  if (phone) updateFields.phone = phone;
  if (age) updateFields.age = age;
  if (email) updateFields.email = email;

  const user = await User.findByIdAndUpdate(
    req.user._id,
    { $set: updateFields },
    { new: true },
  );
  if (!user) return next(new Error("User not found", { cause: 404 }));

  return res.status(200).json({
    success: true,
    msg: "User updated successfully",
    results: { user },
  });
};

export const deleteUser = async (req, res, next) => {
  await User.findByIdAndDelete(req.user._id);
  return res
    .status(200)
    .json({ success: true, msg: "User deleted successfully" });
};

export const softDelete = async (req, res, next) => {
  const user = await User.findByIdAndUpdate(
    req.user._id,
    { deleted: true },
    { new: true },
  );
  return res.json({ user });
};

export const logout = async (req, res, next) => {
  const { token } = req.headers;
  if (!token)
    return next(
      new Error("Token missing! from logout function", { cause: 401 }),
    );
  // change isValid value in the token model
  await Token.findOneAndUpdate({ token }, { isValid: false }, { new: true });
  // console.log(token);
  return res.status(200).json({ success: true, msg: "User logged out" });
};

export const activateAccount = async (req, res, next) => {
  const { token } = req.params;

  // payload
  const payload = jwt.verify(token, process.env.SECRET_KEY);

  // update
  await User.findOneAndUpdate(
    { email: payload.email },
    {
      isConfirmed: true,
      $unset: { activationExpires: 1 },
    },
    { new: true },
  );

  const html = readFileSync(
    join(__dirname, "../../views/activation-success.html"),
    "utf-8",
  );
  return res.send(html);
};

export const sendCode = async (req, res, next) => {
  const user = await User.findOne({ email: req.body.email });
  if (!user) return next(new Error("user not found"));

  // check activation
  if (!user.isConfirmed) return next(new Error("Activate account first!"));

  // generate forget code
  const code = randomstring.generate({
    length: 5,
    charset: "numeric",
  });

  // save in DB
  user.forgetCode = code;
  await user.save();

  // send email with code
  const messageSent = await sendEmails({
    to: user.email,
    subject: "Reset password",
    html: `<div>${code}</div>`,
  });
  if (!messageSent) return next(new Error("Email invalid!"));
  return res.send("You can reset your password now!");
};

export const resetPassword = async (req, res, next) => {
  let user = await User.findOne({ email: req.body.email });
  if (!user) return next(new Error("User not found", { cause: 404 }));

  // check code
  if (user.forgetCode !== req.body.code)
    return next(new Error("Invalid code!"));

  // delete forget code
  // await User.findOneAndUpdate(
  //   {
  //     email: req.body.email,
  //   },
  //   { $unset: { forgetCode: 1 } }
  // );
  user.password = bcryptjs.hashSync(
    req.body.password,
    parseInt(process.env.SALT_ROUND),
  );
  await user.save();

  // invalidate user token's
  const tokens = await Token.find({ user: user._id });

  tokens.forEach(async (token) => {
    token.isValid = false;
    await token.save();
  });
  return res.json({ success: true, msg: "Try to login now!" });
};

export const getProfile = async (req, res, next) => {
  return res.status(200).json({
    success: true,
    user: req.user,
  });
};
