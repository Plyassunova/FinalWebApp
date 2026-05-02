const request = require('supertest');
const app = require('../src/app');
const { pool } = require('../src/config/postgres');

jest.mock('../src/config/postgres', () => ({
  initPostgres: jest.fn(),
  pool: {
    query: jest.fn()
  }
}));

describe('Notifications API', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should create a new notification', async () => {
    const mockNotification = { id: 1, recipient: 'user@test.com', message: 'Test', status: 'unread' };
    pool.query.mockResolvedValue({ rows: [mockNotification] });

    const response = await request(app)
      .post('/api/notifications')
      .send({ recipient: 'user@test.com', message: 'Test' });

    expect(response.status).toBe(201);
    expect(response.body.notification).toEqual(mockNotification);
    expect(pool.query).toHaveBeenCalledTimes(1);
  });

  it('should return 400 if required fields are missing on create', async () => {
    const response = await request(app)
      .post('/api/notifications')
      .send({ message: 'No recipient' });

    expect(response.status).toBe(400);
    expect(response.body.message).toBe('recipient and message are required');
  });

  it('should return 500 on db error during creation', async () => {
    pool.query.mockRejectedValue(new Error('DB Error'));

    const response = await request(app)
      .post('/api/notifications')
      .send({ recipient: 'Error', message: 'User' });

    expect(response.status).toBe(500);
  });

  it('should get all notifications', async () => {
    const mockNotifications = [
      { id: 1, recipient: 'user1', message: 'Hi' },
      { id: 2, recipient: 'user2', message: 'Hello' }
    ];
    pool.query.mockResolvedValue({ rowCount: 2, rows: mockNotifications });

    const response = await request(app).get('/api/notifications');

    expect(response.status).toBe(200);
    expect(response.body.count).toBe(2);
  });

  it('should return 500 on db error when fetching all notifications', async () => {
    pool.query.mockRejectedValue(new Error('DB Error GetAll'));
    const response = await request(app).get('/api/notifications');
    expect(response.status).toBe(500);
  });

  it('should get a notification by ID', async () => {
    const mockNotification = { id: 1, recipient: 'user1', message: 'Hi' };
    pool.query.mockResolvedValue({ rowCount: 1, rows: [mockNotification] });

    const response = await request(app).get('/api/notifications/1');
    expect(response.status).toBe(200);
  });

  it('should return 404 for non-existent notification ID', async () => {
    pool.query.mockResolvedValue({ rowCount: 0, rows: [] });
    const response = await request(app).get('/api/notifications/999');
    expect(response.status).toBe(404);
  });

  it('should update a notification', async () => {
    const current = { id: 1, recipient: 'Old', message: 'Old MSG', status: 'unread' };
    const updated = { id: 1, recipient: 'New', message: 'New MSG', status: 'read' };

    pool.query
      .mockResolvedValueOnce({ rowCount: 1, rows: [current] })
      .mockResolvedValueOnce({ rows: [updated] });

    const response = await request(app)
      .put('/api/notifications/1')
      .send({ status: 'read' });

    expect(response.status).toBe(200);
    expect(response.body.notification).toEqual(updated);
  });

  it('should return 404 when updating non-existent notification', async () => {
    pool.query.mockResolvedValueOnce({ rowCount: 0, rows: [] });
    const response = await request(app).put('/api/notifications/999').send({ status: 'read' });
    expect(response.status).toBe(404);
  });

  it('should delete a notification', async () => {
    const mockData = { id: 1, recipient: 'To Delete', message: 'Del' };
    pool.query.mockResolvedValue({ rowCount: 1, rows: [mockData] });

    const response = await request(app).delete('/api/notifications/1');
    expect(response.status).toBe(200);
  });

  it('should return 404 when deleting non-existent notification', async () => {
    pool.query.mockResolvedValue({ rowCount: 0, rows: [] });
    const response = await request(app).delete('/api/notifications/999');
    expect(response.status).toBe(404);
  });

  it('should return 500 on db error when fetching single notification', async () => {
    pool.query.mockRejectedValue(new Error('DB Error GetOne'));
    const response = await request(app).get('/api/notifications/1');
    expect(response.status).toBe(500);
  });

  it('should return 500 on db error when updating notification', async () => {
    pool.query.mockRejectedValue(new Error('DB Error Update'));
    const response = await request(app).put('/api/notifications/1').send({ status: 'read' });
    expect(response.status).toBe(500);
  });

  it('should return 500 on db error when deleting notification', async () => {
    pool.query.mockRejectedValue(new Error('DB Error Delete'));
    const response = await request(app).delete('/api/notifications/1');
    expect(response.status).toBe(500);
  });

  it('should format express errors properly', async () => {
    const response = await request(app)
      .post('/api/notifications')
      .set('Content-Type', 'application/json')
      .send('{"bad_json"');
    
    expect(response.status).toBe(400);
  });
});
