const { pool } = require('../config/postgres');

exports.createNotification = async (req, res) => {
  try {
    const { recipient, message, status } = req.body;

    if (!recipient || !message) {
      return res.status(400).json({ message: 'recipient and message are required' });
    }

    const query = 'INSERT INTO notifications (recipient, message, status) VALUES ($1, $2, $3) RETURNING *';
    const values = [recipient, message, status || 'unread'];
    
    const result = await pool.query(query, values);
    res.status(201).json({ message: 'Notification created successfully', notification: result.rows[0] });
  } catch (error) {
    res.status(500).json({ message: 'Error creating notification', error: error.message });
  }
};

exports.getAllNotifications = async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM notifications ORDER BY created_at DESC');
    res.status(200).json({ count: result.rowCount, notifications: result.rows });
  } catch (error) {
    res.status(500).json({ message: 'Error retrieving notifications', error: error.message });
  }
};

exports.getNotificationById = async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM notifications WHERE id = $1', [req.params.id]);
    if (result.rowCount === 0) {
      return res.status(404).json({ message: 'Notification not found' });
    }
    res.status(200).json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ message: 'Error retrieving notification', error: error.message });
  }
};

exports.updateNotification = async (req, res) => {
  try {
    const { recipient, message, status } = req.body;

    const check = await pool.query('SELECT * FROM notifications WHERE id = $1', [req.params.id]);
    if (check.rowCount === 0) {
      return res.status(404).json({ message: 'Notification not found' });
    }

    const currentNotification = check.rows[0];
    const newRecipient = recipient !== undefined ? recipient : currentNotification.recipient;
    const newMessage = message !== undefined ? message : currentNotification.message;
    const newStatus = status !== undefined ? status : currentNotification.status;

    const query = 'UPDATE notifications SET recipient = $1, message = $2, status = $3 WHERE id = $4 RETURNING *';
    const values = [newRecipient, newMessage, newStatus, req.params.id];

    const result = await pool.query(query, values);
    res.status(200).json({ message: 'Notification updated successfully', notification: result.rows[0] });
  } catch (error) {
    res.status(500).json({ message: 'Error updating notification', error: error.message });
  }
};

exports.deleteNotification = async (req, res) => {
  try {
    const result = await pool.query('DELETE FROM notifications WHERE id = $1 RETURNING *', [req.params.id]);
    if (result.rowCount === 0) {
      return res.status(404).json({ message: 'Notification not found' });
    }
    res.status(200).json({ message: 'Notification deleted successfully', notification: result.rows[0] });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting notification', error: error.message });
  }
};