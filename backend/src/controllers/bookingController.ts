import { Request, Response } from "express";
import { Pool } from "pg";

import dotenv from "dotenv";
dotenv.config();

const pool = new Pool({
  user: process.env.DB_USER,
  host: process.env.DB_HOST,
  database: process.env.DB_NAME,
  password: process.env.DB_PASSWORD,
  port: Number(process.env.DB_PORT),
});

export class BookingController {

  static async create(req: Request, res: Response) {
    try {
      const { name, phone, date } = req.body;

      const result = await pool.query(
        "INSERT INTO bookings (name, phone, date) VALUES ($1, $2, $3) RETURNING *",
        [name, phone, date]
      );

      return res.status(201).json(result.rows[0]);
    } catch (error) {
      console.error(error);
      return res.status(500).json({ error: "Server error" });
    }
  }

  static async getAll(req: Request, res: Response) {
    try {
      const result = await pool.query("SELECT * FROM bookings ORDER BY id DESC");
      return res.json(result.rows);
    } catch (error) {
      console.error(error);
      return res.status(500).json({ error: "Server error" });
    }
  }

  static async getById(req: Request, res: Response) {
    try {
      const { id } = req.params;

      const result = await pool.query(
        "SELECT * FROM bookings WHERE id = $1",
        [id]
      );

      if (result.rowCount === 0) {
        return res.status(404).json({ error: "Booking not found" });
      }

      return res.json(result.rows[0]);
    } catch (error) {
      console.error(error);
      return res.status(500).json({ error: "Server error" });
    }
  }

  static async update(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const { name, phone, date } = req.body;

      const result = await pool.query(
        "UPDATE bookings SET name=$1, phone=$2, date=$3 WHERE id=$4 RETURNING *",
        [name, phone, date, id]
      );

      if (result.rowCount === 0) {
        return res.status(404).json({ error: "Booking not found" });
      }

      return res.json(result.rows[0]);
    } catch (error) {
      console.error(error);
      return res.status(500).json({ error: "Server error" });
    }
  }

  static async partialUpdate(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const fields = req.body;

      if (!fields || Object.keys(fields).length === 0) {
        return res.status(400).json({ error: "No fields provided" });
      }

      const keys = Object.keys(fields);
      const values = Object.values(fields);

      const setClause = keys
        .map((key, index) => `${key} = $${index + 1}`)
        .join(", ");

      const query = `
        UPDATE bookings
        SET ${setClause}
        WHERE id = $${keys.length + 1}
        RETURNING *
      `;

      const result = await pool.query(query, [...values, id]);

      if (result.rowCount === 0) {
        return res.status(404).json({ error: "Booking not found" });
      }

      return res.json(result.rows[0]);
    } catch (error) {
      console.error(error);
      return res.status(500).json({ error: "Server error" });
    }
  }

  static async delete(req: Request, res: Response) {
    try {
      const { id } = req.params;

      const result = await pool.query(
        "DELETE FROM bookings WHERE id = $1 RETURNING *",
        [id]
      );

      if (result.rowCount === 0) {
        return res.status(404).json({ error: "Booking not found" });
      }

      return res.json({ message: "Booking deleted successfully" });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ error: "Server error" });
    }
  }
}