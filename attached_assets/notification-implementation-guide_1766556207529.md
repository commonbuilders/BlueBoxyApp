# BlueBoxy Notification System - Implementation Guide

## Overview

This guide provides step-by-step instructions for implementing the personality-driven push notification system in BlueBoxy. The system is designed to send timely, personalized reminders based on the user's partner's personality type.

## Prerequisites

- Node.js 16+ or compatible runtime
- PostgreSQL database
- Push notification service (Firebase Cloud Messaging or Apple Push Notification Service)
- Existing BlueBoxy backend with user and partner data

## Installation Steps

### Step 1: Install Required Dependencies

```bash
npm install node-cron
npm install firebase-admin  # For Firebase Cloud Messaging
# OR
npm install apn  # For Apple Push Notification Service
```

### Step 2: Database Schema Updates

Run the following SQL migrations to add the necessary tables and columns:

```sql
-- Create notifications table
CREATE TABLE IF NOT EXISTS notifications (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id),
  partner_id INTEGER NOT NULL REFERENCES partners(id),
  notification_type VARCHAR(255) NOT NULL,
  content TEXT NOT NULL,
  sent_at TIMESTAMP NOT NULL DEFAULT NOW(),
  status VARCHAR(50) NOT NULL DEFAULT 'sent',
  CONSTRAINT fk_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_partner FOREIGN KEY (partner_id) REFERENCES partners(id) ON DELETE CASCADE
);

-- Add indexes for performance
CREATE INDEX idx_notifications_user_id ON notifications(user_id);
CREATE INDEX idx_notifications_partner_id ON notifications(partner_id);
CREATE INDEX idx_notifications_sent_at ON notifications(sent_at);
CREATE INDEX idx_notifications_type ON notifications(notification_type);

-- Add notification preferences to user_preferences table
ALTER TABLE user_preferences 
ADD COLUMN IF NOT EXISTS notification_frequency VARCHAR(50) DEFAULT 'medium',
ADD COLUMN IF NOT EXISTS quiet_hours_start TIME DEFAULT '22:00:00',
ADD COLUMN IF NOT EXISTS quiet_hours_end TIME DEFAULT '07:00:00';

-- Add push_token to users table if not exists
ALTER TABLE users 
ADD COLUMN IF NOT EXISTS push_token VARCHAR(500);
```

### Step 3: Add Chronos Service to Your Backend

1. Copy the `chronos-service.ts` file to your `server/` directory
2. Import and initialize the service in your main server file:

```typescript
// server/index.ts or server/app.ts
import { runNotificationScheduler } from './chronos-service';

// After your server is set up and database is connected
runNotificationScheduler();
console.log('Chronos Notification Service initialized');
```

### Step 4: Configure Push Notification Service

#### For Firebase Cloud Messaging:

1. Download your Firebase service account key JSON file
2. Initialize Firebase Admin SDK:

```typescript
// server/firebase-config.ts
import admin from 'firebase-admin';
import serviceAccount from './path/to/serviceAccountKey.json';

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount as admin.ServiceAccount)
});

export const messaging = admin.messaging();
```

3. Update the `sendPushNotification` function in `chronos-service.ts`:

```typescript
import { messaging } from './firebase-config';

const sendPushNotification = async (
  pushToken: string,
  content: string,
  notificationType: string
): Promise<void> => {
  try {
    await messaging.send({
      token: pushToken,
      notification: {
        title: 'BlueBoxy Reminder',
        body: content
      },
      data: {
        type: notificationType
      }
    });
  } catch (error) {
    console.error('Error sending push notification:', error);
  }
};
```

#### For Apple Push Notification Service:

```typescript
import apn from 'apn';

const apnProvider = new apn.Provider({
  token: {
    key: './path/to/AuthKey.p8',
    keyId: 'YOUR_KEY_ID',
    teamId: 'YOUR_TEAM_ID'
  },
  production: false // Set to true for production
});

const sendPushNotification = async (
  pushToken: string,
  content: string,
  notificationType: string
): Promise<void> => {
  const notification = new apn.Notification();
  notification.alert = content;
  notification.topic = 'com.blueboxy.app';
  notification.payload = { type: notificationType };

  try {
    await apnProvider.send(notification, pushToken);
  } catch (error) {
    console.error('Error sending push notification:', error);
  }
};
```

### Step 5: Add API Endpoints for Notification Management

Add these endpoints to your `routes.ts` file:

```typescript
// Test notification endpoint
app.post('/api/notifications/test', async (req, res) => {
  const { userId } = req.body;
  
  try {
    const user = await db.query('SELECT push_token FROM users WHERE id = $1', [userId]);
    
    if (!user.rows[0]?.push_token) {
      return res.status(400).json({ error: 'No push token found for user' });
    }

    await sendPushNotification(
      user.rows[0].push_token,
      'This is a test notification from BlueBoxy!',
      'test'
    );

    res.json({ success: true, message: 'Test notification sent' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to send test notification' });
  }
});

// Get notification history
app.get('/api/notifications/history', async (req, res) => {
  const { userId } = req.query;

  try {
    const notifications = await db.query(`
      SELECT * FROM notifications
      WHERE user_id = $1
      ORDER BY sent_at DESC
      LIMIT 50
    `, [userId]);

    res.json({ notifications: notifications.rows });
  } catch (error) {
    res.status(500).json({ error: 'Failed to retrieve notification history' });
  }
});

// Update notification preferences
app.put('/api/notifications/preferences', async (req, res) => {
  const { userId, frequency, quietHoursStart, quietHoursEnd } = req.body;

  try {
    await db.query(`
      UPDATE user_preferences
      SET notification_frequency = $1,
          quiet_hours_start = $2,
          quiet_hours_end = $3
      WHERE user_id = $4
    `, [frequency, quietHoursStart, quietHoursEnd, userId]);

    res.json({ success: true, message: 'Preferences updated' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to update preferences' });
  }
});

// Register push token
app.post('/api/notifications/register-token', async (req, res) => {
  const { userId, pushToken } = req.body;

  try {
    await db.query('UPDATE users SET push_token = $1 WHERE id = $2', [pushToken, userId]);
    res.json({ success: true, message: 'Push token registered' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to register push token' });
  }
});
```

### Step 6: Frontend Integration

#### React Native (Expo) Example:

```typescript
// Register for push notifications
import * as Notifications from 'expo-notifications';

const registerForPushNotifications = async () => {
  const { status } = await Notifications.requestPermissionsAsync();
  
  if (status !== 'granted') {
    alert('Push notifications permission denied');
    return;
  }

  const token = (await Notifications.getExpoPushTokenAsync()).data;
  
  // Send token to backend
  await fetch('/api/notifications/register-token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ userId: currentUser.id, pushToken: token })
  });
};

// Handle notification responses
Notifications.addNotificationResponseReceivedListener(response => {
  const notificationType = response.notification.request.content.data.type;
  // Navigate to appropriate screen based on notification type
});
```

### Step 7: Testing

1. **Test the scheduler**: Temporarily modify the cron schedule to run every minute for testing:
   ```typescript
   cron.schedule('* * * * *', async () => { ... });
   ```

2. **Test a single notification**:
   ```bash
   curl -X POST http://localhost:5000/api/notifications/test \
     -H "Content-Type: application/json" \
     -d '{"userId": 1}'
   ```

3. **Verify database entries**:
   ```sql
   SELECT * FROM notifications ORDER BY sent_at DESC LIMIT 10;
   ```

4. **Test quiet hours**: Set quiet hours and verify notifications are not sent during that time

5. **Test different personality types**: Create test users with different partner personality types and verify appropriate notifications are sent

### Step 8: Production Deployment

1. **Set the cron schedule back to hourly**:
   ```typescript
   cron.schedule('0 * * * *', async () => { ... });
   ```

2. **Enable production mode for push notifications**

3. **Set up monitoring and logging**:
   - Monitor notification delivery rates
   - Track user engagement with notifications
   - Set up alerts for failed notifications

4. **Configure environment variables**:
   ```
   FIREBASE_PROJECT_ID=your_project_id
   FIREBASE_PRIVATE_KEY=your_private_key
   FIREBASE_CLIENT_EMAIL=your_client_email
   ```

## Customization

### Adjusting Notification Frequency

Users can adjust their notification frequency through the app settings. The three levels are:

- **Low**: Reduces notification frequency by 50%
- **Medium**: Default frequency as defined in the rules
- **High**: Increases notification frequency by 25%

To implement this, modify the `shouldSendNotification` function to account for the user's preference.

### Adding New Notification Types

To add a new notification type:

1. Add a new rule to the `NOTIFICATION_RULES` array in `chronos-service.ts`
2. Define the personality type, timing, and content
3. Update the frontend to handle the new notification type

### Customizing Notification Content

The current implementation uses static content. To make it more dynamic:

1. Integrate with the OpenAI message generation system you already have
2. Pass the notification type and personality type to the AI
3. Generate personalized content on-the-fly

Example:
```typescript
const content = await generateAIMessage(user.personality_type, rule.notificationType);
```

## Troubleshooting

### Notifications Not Sending

1. Check that the cron job is running: Look for log messages in your console
2. Verify push tokens are registered: Query the users table
3. Check quiet hours settings: Ensure current time is not in quiet hours
4. Verify personality types are set correctly in the database

### Duplicate Notifications

1. Check the `lastSent` logic in `shouldSendNotification`
2. Verify the frequency settings are correct
3. Ensure the cron job is not running multiple times

### Performance Issues

1. Add database indexes on frequently queried columns
2. Consider batching notifications instead of processing one at a time
3. Implement a queue system (e.g., Bull or RabbitMQ) for large user bases

## Support

For questions or issues, refer to the main BlueBoxy documentation or contact the development team.

