const EXPO_PUSH_URL = 'https://exp.host/--/api/v2/push/send';
const EXPO_TOKEN_REGEX = /^(ExponentPushToken|ExpoPushToken)\[[A-Za-z0-9\-_]+\]$/;

/**
 * Validates that a token matches Expo's official push token format.
 * Prevents SSRF/injection of arbitrary strings into the push queue.
 */
const isValidExpoPushToken = (token) => {
  if (typeof token !== 'string') return false;
  return EXPO_TOKEN_REGEX.test(token.trim());
};

/**
 * Sends one or more push notifications through Expo's HTTPS Push API.
 * Uses a 5s AbortController timeout so slow upstream responses never block requests.
 */
const sendExpoPushMessages = async (messages = []) => {
  const validMessages = messages.filter((m) => m && isValidExpoPushToken(m.to));
  if (!validMessages.length) return { ok: true, sent: 0 };

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 5000);

  try {
    const response = await fetch(EXPO_PUSH_URL, {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        'Accept-Encoding': 'gzip, deflate',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(validMessages),
      signal: controller.signal,
    });

    if (!response.ok) {
      return { ok: false, status: response.status, sent: 0 };
    }

    const result = await response.json().catch(() => null);
    return { ok: true, sent: validMessages.length, result };
  } catch (err) {
    return { ok: false, error: err?.message || 'Push delivery failed', sent: 0 };
  } finally {
    clearTimeout(timeout);
  }
};

/**
 * Sends a single push notification to a recipient user document (if opted in and has a valid token).
 */
const sendPushToUser = async (recipient, { title, body, data = {}, channelId = 'default' }) => {
  try {
    if (!recipient || recipient.pushEnabled === false) return { ok: false, skipped: true };
    const token = recipient.expoPushToken;
    if (!isValidExpoPushToken(token)) return { ok: false, skipped: true };

    return await sendExpoPushMessages([
      {
        to: token.trim(),
        sound: 'default',
        title: String(title || 'Flayra').slice(0, 80),
        body: String(body || '').slice(0, 180),
        data,
        channelId,
        priority: 'high',
      },
    ]);
  } catch {
    return { ok: false, sent: 0 };
  }
};

module.exports = {
  EXPO_PUSH_URL,
  isValidExpoPushToken,
  sendExpoPushMessages,
  sendPushToUser,
};
