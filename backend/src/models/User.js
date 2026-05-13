const db = require('../config/db');

/**
 * User Model - Database operations for users
 */
class User {
  /**
   * Find user by email
   */
  static async findByEmail(email) {
    try {
      const [rows] = await db.query('SELECT * FROM users WHERE email = ?', [email]);
      return rows[0] || null;
    } catch (error) {
      throw new Error(`Error finding user by email: ${error.message}`);
    }
  }

  /**
   * Find user by ID
   */
  static async findById(id) {
    try {
      const [rows] = await db.query('SELECT * FROM users WHERE id = ?', [id]);
      return rows[0] || null;
    } catch (error) {
      throw new Error(`Error finding user by ID: ${error.message}`);
    }
  }

  /**
   * Find user by username
   */
  static async findByUsername(username) {
    try {
      const [rows] = await db.query('SELECT * FROM users WHERE username = ?', [username]);
      return rows[0] || null;
    } catch (error) {
      throw new Error(`Error finding user by username: ${error.message}`);
    }
  }

  /**
   * Create a new user
   */
  static async create(userData) {
    try {
      const {
        username,
        email,
        password,
        first_name,
        last_name,
        phone,
        address,
        city,
        state,
        postal_code,
        country
      } = userData;

      const query = `
        INSERT INTO users (username, email, password, first_name, last_name, 
                          phone, address, city, state, postal_code, country)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `;

      const [result] = await db.query(query, [
        username,
        email,
        password,
        first_name,
        last_name,
        phone,
        address,
        city,
        state,
        postal_code,
        country
      ]);

      return result.insertId;
    } catch (error) {
      throw new Error(`Error creating user: ${error.message}`);
    }
  }

  /**
   * Update user profile
   */
  static async update(id, userData) {
    try {
      const {
        first_name,
        last_name,
        phone,
        address,
        city,
        state,
        postal_code,
        country
      } = userData;

      const query = `
        UPDATE users 
        SET first_name = ?, last_name = ?, phone = ?, address = ?,
            city = ?, state = ?, postal_code = ?, country = ?,
            updated_at = CURRENT_TIMESTAMP
        WHERE id = ?
      `;

      await db.query(query, [
        first_name,
        last_name,
        phone,
        address,
        city,
        state,
        postal_code,
        country,
        id
      ]);

      return true;
    } catch (error) {
      throw new Error(`Error updating user: ${error.message}`);
    }
  }

  /**
   * Get user with order history
   */
  static async getUserWithOrders(userId) {
    try {
      const [userRows] = await db.query(
        'SELECT id, username, email, first_name, last_name, phone, address, city, state, postal_code, country, created_at FROM users WHERE id = ?',
        [userId]
      );

      if (!userRows.length) return null;

      const user = userRows[0];

      // Get user's order history
      const [orders] = await db.query(
        `SELECT o.id, o.total_amount, o.status, o.shipping_address, o.created_at,
                COUNT(oi.id) as item_count
         FROM orders o
         LEFT JOIN order_items oi ON o.id = oi.order_id
         WHERE o.user_id = ?
         GROUP BY o.id
         ORDER BY o.created_at DESC`,
        [userId]
      );

      // Get detailed order items for each order
      const ordersWithItems = await Promise.all(
        orders.map(async (order) => {
          const [items] = await db.query(
            `SELECT oi.id, p.name, oi.quantity, oi.price_at_purchase,
                    (oi.quantity * oi.price_at_purchase) as subtotal
             FROM order_items oi
             JOIN products p ON oi.product_id = p.id
             WHERE oi.order_id = ?`,
            [order.id]
          );
          return { ...order, items };
        })
      );

      return {
        ...user,
        orders: ordersWithItems
      };
    } catch (error) {
      throw new Error(`Error fetching user with orders: ${error.message}`);
    }
  }
}

module.exports = User;
