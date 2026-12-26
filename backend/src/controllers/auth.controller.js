import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { eq } from "drizzle-orm";
import { db } from "../db/index.js";
import { users } from "../models/schema.js";
import { ApiError } from "../utils/api-error.js";
import { ApiResponse } from "../utils/api-response.js";

const makeToken = (user) => jwt.sign(
  { id: user.id, email: user.email },
  process.env.JWT_SECRET,
  { expiresIn: process.env.JWT_EXPIRES_IN || "1d" }
);

export const register = async (req, res) => {
  const { name, email, password } = req.body;

  const normalizedEmail = email.toLowerCase();
  const [existingUser] = await db.select({ id: users.id })
    .from(users)
    .where(eq(users.email, normalizedEmail))
    .limit(1);

  if (existingUser) throw new ApiError(409, "Email is already registered");

  const passwordHash = await bcrypt.hash(password, 10);

  const [user] = await db.insert(users)
    .values({
      name,
      email: normalizedEmail,
      passwordHash,
    })
    .returning({ id: users.id, name: users.name, email: users.email });

  return res.status(201).json(new ApiResponse(201, { user }, "Account created"));
};

export const login = async (req, res) => {
  const { email, password } = req.body;
  const [user] = await db.select()
    .from(users)
    .where(eq(users.email, email.toLowerCase()))
    .limit(1);
  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    throw new ApiError(401, "Email or password is incorrect");
  }
  const publicUser = { id: user.id, name: user.name, email: user.email };
  return res.status(200).json(new ApiResponse(200, { user: publicUser, token: makeToken(publicUser) }, "Login successful"));
};


export const logout = (req, res) => {
  return res
    .status(200)
    .json(new ApiResponse(200, {}, "Logged out successfully"));
};
