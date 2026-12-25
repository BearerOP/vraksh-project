const crypto = require("crypto");
const User = require("../models/User");
const { sendEmail } = require("../utils/emailService");
const { sendTokens } = require("./authController");

// Signing in by email. Each email holds two ways in: a 6-digit code to type,
// and a link with a long random token. The code is short enough to guess, so it
// only works together with its email address and only for a few tries. The token
// cannot be guessed, so the link still works after someone uses up the tries.

const MINUTE = 60 * 1000;
const VALID_FOR = 10 * MINUTE;
const MAX_TRIES = 5;
const MAX_EMAILS_PER_HOUR = 5;

const hash = (value) => crypto.createHash("sha256").update(value).digest("hex");

const signInEmail = (code, link) => `
  <p>Your Vraksh sign-in code is <strong>${code}</strong>.</p>
  <p>Or <a href="${link}">sign in with this link</a>.</p>
  <p>Both work once, for the next 10 minutes. If you did not ask to sign in,
  you can ignore this email.</p>`;

const sendMagicLink = async (req, res) => {
  const { email } = req.body;
  // Anything but text could reach the database as a query of its own.
  if (typeof email !== "string" || !email.trim()) {
    return res
      .status(400)
      .json({ success: false, message: "Enter your email address." });
  }

  try {
    const address = email.trim();
    let user = await User.findOne({ email: address });
    if (!user) {
      user = await User.create({
        email: address,
        username: address.split("@")[0],
      });
    }

    const code = crypto.randomInt(100000, 1000000).toString();
    const token = crypto.randomBytes(32).toString("hex");
    const now = Date.now();

    // One update both checks the limits and saves the code, so requests sent at
    // the same moment cannot all get through. `authSends` is newest first.
    const allowed = await User.findOneAndUpdate(
      {
        _id: user._id,
        "authSends.0": { $not: { $gt: new Date(now - MINUTE) } },
        [`authSends.${MAX_EMAILS_PER_HOUR - 1}`]: {
          $not: { $gt: new Date(now - 60 * MINUTE) },
        },
      },
      {
        $set: {
          authKey: hash(code),
          authLinkKey: hash(token),
          authKeyExpire: new Date(now + VALID_FOR),
          authTries: 0,
        },
        $push: {
          authSends: {
            $each: [new Date(now)],
            $position: 0,
            $slice: MAX_EMAILS_PER_HOUR,
          },
        },
      },
    );
    if (!allowed) {
      return res.status(429).json({
        success: false,
        message:
          "We already sent you an email. Check your inbox, or try again in a few minutes.",
      });
    }

    // The token goes after the #, which browsers never send to a server, so it
    // stays out of request logs.
    const link = `${process.env.FRONTEND_URL}/auth/magic-link#token=${token}`;
    await sendEmail({
      to: user.email,
      subject: "Sign in to Vraksh",
      html: signInEmail(code, link),
    });

    res
      .status(200)
      .json({ success: true, message: "Magic link sent to your email." });
  } catch (error) {
    console.error("Could not send a sign-in email:", error);
    res.status(500).json({ success: false, message: "Internal server error" });
  }
};

/** Counts the try before looking at the code, so parallel guesses all count. */
const findByCode = async (email, code) => {
  const user = await User.findOneAndUpdate(
    {
      email: email.trim(),
      authKeyExpire: { $gt: new Date() },
      authTries: { $lt: MAX_TRIES },
    },
    { $inc: { authTries: 1 } },
  ).select("+authKey");
  return user?.authKey === hash(code.trim()) ? { authKey: user.authKey } : null;
};

const verifyMagicLink = async (req, res) => {
  const { email, code, token } = req.body;

  try {
    let match = null;
    if (typeof token === "string") {
      match = { authLinkKey: hash(token) };
    } else if (typeof email === "string" && typeof code === "string") {
      match = await findByCode(email, code);
      if (match) match.email = email.trim();
    }

    // Clearing both in the same step that finds them makes them work only once.
    const user =
      match &&
      (await User.findOneAndUpdate(
        { ...match, authKeyExpire: { $gt: new Date() } },
        { $set: { authKey: null, authLinkKey: null, authKeyExpire: null } },
      ));

    if (!user) {
      return res.status(400).json({
        success: false,
        message:
          "That code or link is wrong or has expired. Check it, or ask for a new one.",
      });
    }

    res.status(200).json({
      success: true,
      message: "Logged in successfully",
      token: await sendTokens(res, user._id),
    });
  } catch (error) {
    console.error("Could not sign in by email:", error);
    res.status(500).json({ success: false, message: "Internal server error" });
  }
};

module.exports = { sendMagicLink, verifyMagicLink };
