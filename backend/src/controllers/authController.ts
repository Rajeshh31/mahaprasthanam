import db from "../config/database";
import { Request, Response } from "express";
import bcrypt from "bcrypt";
import { v4 as uuidv4 } from "uuid";

export class AuthController {

  static async login(req: Request, res: Response) {
    try {
      const { email, password } = req.body;

      if (!email || !password) {
        return res.status(400).json({ error: "Email and password required" });
      }

      const result = await db.query(
        "SELECT * FROM users WHERE email = $1",
        [email]
      );

      const user = result.rows[0];

      if (!user) {
        return res.status(401).json({ error: "Invalid credentials" });
      }

      const isMatch = await bcrypt.compare(password, user.password);

      if (!isMatch) {
        return res.status(401).json({ error: "Invalid credentials" });
      }

      return res.status(200).json({
        token: "test-token",
        user: {
          id: user.id,
          email: user.email,
          role: user.role
        }
      });

    } catch (error) {
      console.error("Login error:", error);
      return res.status(500).json({ error: "Server error" });
    }
  }

  static async register(req: Request, res: Response) {
    try {
      const { email, password } = req.body;

      if (!email || !password) {
        return res.status(400).json({ error: "Email and password required" });
      }

      const hashedPassword = await bcrypt.hash(password, 10);

      await db.query(
        "INSERT INTO users (id, email, password, role) VALUES ($1, $2, $3, $4)",
        [uuidv4(), email, hashedPassword, "admin"]
      );

      return res.status(201).json({ message: "User registered" });

    } catch (error) {
      console.error("Register error:", error);
      return res.status(500).json({ error: "Server error" });
    }
  }
}