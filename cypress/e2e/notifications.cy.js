describe('Push Notification System E2E Tests', () => {
  beforeEach(() => {
    cy.intercept('GET', '/api/notifications', {
      statusCode: 200,
      body: {
        notifications: [
          { id: 1, recipient: 'alice@example.com', message: 'Promo code: SAVE20', status: 'unread' },
          { id: 2, recipient: 'bob@example.com', message: 'Your order is shipped', status: 'read' }
        ]
      }
    }).as('getNotifications');

    cy.visit('http://localhost:3000/');
    cy.wait('@getNotifications');
  });

  it('should load the application correctly', () => {
    cy.contains('h1', 'Notification Center');
    cy.contains('E-Commerce Push Notification Management System');
    cy.title().should('eq', 'E-Commerce - Push Notifications');
  });

  it('should display the compose notification form with all fields', () => {
    cy.get('#recipient').should('exist').and('have.attr', 'placeholder', 'e.g. user@example.com');
    cy.get('#message').should('exist').and('have.attr', 'placeholder', 'Type your push notification text here...');
    cy.get('#status').should('exist');
    cy.get('button[type="submit"]').contains('Send Notification');
  });

  it('should enforce required fields on form submission', () => {
    cy.get('button[type="submit"]').click();
    cy.get('#recipient').invoke('prop', 'validationMessage').should('not.be.empty');
  });

  it('should allow typing into the form fields', () => {
    cy.get('#recipient').type('new@target.com').should('have.value', 'new@target.com');
    cy.get('#message').type('New push message').should('have.value', 'New push message');
    cy.get('#status').select('read').should('have.value', 'read');
  });

  it('should clear the form when clicking the Clear button', () => {
    cy.get('#recipient').type('clear@me.com');
    cy.get('#message').type('Clear this message');
    cy.get('#status').select('read');
    
    cy.contains('button', 'Clear').click();
    
    cy.get('#recipient').should('have.value', '');
    cy.get('#message').should('have.value', '');
    cy.get('#status').should('have.value', 'unread');
  });

  it('should display existing notifications in the table', () => {
    cy.get('#notificationTableBody tr').should('have.length', 2);
    cy.get('#notificationTableBody').contains('alice@example.com');
    cy.get('#notificationTableBody').contains('bob@example.com');
  });

  it('should display correct status badges', () => {
    cy.get('.badge-unread').should('contain', 'unread');
    cy.get('.badge-read').should('contain', 'read');
  });

  it('should successfully create a new notification', () => {
    cy.intercept('POST', '/api/notifications', {
      statusCode: 201,
      body: {
         notification: { id: 3, recipient: 'new@user.com', message: 'Hello World', status: 'unread' }
      }
    }).as('createNotification');

    cy.intercept('GET', '/api/notifications', {
      statusCode: 200,
      body: {
        notifications: [
          { id: 1, recipient: 'alice@example.com', message: 'Promo code: SAVE20', status: 'unread' },
          { id: 2, recipient: 'bob@example.com', message: 'Your order is shipped', status: 'read' },
          { id: 3, recipient: 'new@user.com', message: 'Hello World', status: 'unread' }
        ]
      }
    }).as('getNotificationsAfterCreate');

    cy.get('#recipient').type('new@user.com');
    cy.get('#message').type('Hello World');
    cy.get('button[type="submit"]').click();

    cy.wait('@createNotification');
    cy.wait('@getNotificationsAfterCreate');

    cy.get('#notificationTableBody tr').should('have.length', 3);
    cy.get('#notificationTableBody').contains('new@user.com');

    cy.get('#recipient').should('have.value', '');
  });

  it('should populate the form when Edit button is clicked', () => {
    cy.get('#notificationTableBody tr').first().contains('Edit').click();
    
    cy.get('#recipient').should('have.value', 'alice@example.com');
    cy.get('#message').should('have.value', 'Promo code: SAVE20');
    cy.get('#status').should('have.value', 'unread');
    cy.get('#notificationId').should('have.value', '1');
  });

  it('should successfully update a notification when Edit form submitted', () => {
    cy.intercept('PUT', '/api/notifications/1', {
      statusCode: 200,
      body: {
         notification: { id: 1, recipient: 'updated_alice@example.com', message: 'Promo code: SAVE20', status: 'read' }
      }
    }).as('updateNotification');

    cy.intercept('GET', '/api/notifications', {
      statusCode: 200,
      body: {
        notifications: [
          { id: 1, recipient: 'updated_alice@example.com', message: 'Promo code: SAVE20', status: 'read' },
          { id: 2, recipient: 'bob@example.com', message: 'Your order is shipped', status: 'read' }
        ]
      }
    }).as('getNotificationsAfterUpdate');

    cy.get('#notificationTableBody tr').first().contains('Edit').click();

    cy.get('#recipient').clear().type('updated_alice@example.com');
    cy.get('#status').select('read');
    cy.get('button[type="submit"]').click();

    cy.wait('@updateNotification');
    cy.wait('@getNotificationsAfterUpdate');

    cy.get('#notificationTableBody tr').first().contains('updated_alice@example.com');
    cy.get('#notificationTableBody tr').first().find('.badge-read').should('exist');
  });

  it('should successfully delete a notification after confirmation', () => {
    cy.intercept('DELETE', '/api/notifications/1', {
      statusCode: 200
    }).as('deleteNotification');

    cy.intercept('GET', '/api/notifications', {
      statusCode: 200,
      body: {
        notifications: [
          { id: 2, recipient: 'bob@example.com', message: 'Your order is shipped', status: 'read' }
        ]
      }
    }).as('getNotificationsAfterDelete');

    cy.on('window:confirm', () => true);

    cy.get('#notificationTableBody tr').first().contains('Delete').click();

    cy.wait('@deleteNotification');
    cy.wait('@getNotificationsAfterDelete');

    cy.get('#notificationTableBody tr').should('have.length', 1);
    cy.get('#notificationTableBody').should('not.contain', 'alice@example.com');
  });

  it('should cancel deletion if confirm prompt is dismissed', () => {
    cy.on('window:confirm', () => false);

    cy.get('#notificationTableBody tr').first().contains('Delete').click();

    cy.get('#notificationTableBody tr').should('have.length', 2);
  });

  it('should add a single simple notification and verify submission', () => {
    cy.intercept('POST', '/api/notifications', {
      statusCode: 201,
      body: {
         notification: { id: 777, recipient: 'one@test.com', message: 'Simple notification', status: 'unread' }
      }
    }).as('createOne');

    cy.intercept('GET', '/api/notifications', {
      statusCode: 200,
      body: {
        notifications: [
          { id: 1, recipient: 'alice@example.com', message: 'Promo code: SAVE20', status: 'unread' },
          { id: 2, recipient: 'bob@example.com', message: 'Your order is shipped', status: 'read' },
          { id: 777, recipient: 'one@test.com', message: 'Simple notification', status: 'unread' }
        ]
      }
    }).as('getListAfterOne');

    cy.get('#recipient').type('one@test.com');
    cy.get('#message').type('Simple notification');
    cy.get('button[type="submit"]').click();

    cy.wait('@createOne');
    cy.wait('@getListAfterOne');

    cy.get('#notificationTableBody tr').should('have.length', 3);
    cy.get('#notificationTableBody').contains('one@test.com');
  });
});
