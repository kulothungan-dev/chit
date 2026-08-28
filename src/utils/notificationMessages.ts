/**
 * AGS Thangamaligai — Utility: Notification Message Templates
 *
 * Single source of truth for the title + body strings of all 5 push
 * notification event types used in the Chit/Scheme system.
 *
 * Used on the CLIENT as a reference for local notification display and
 * in-app toast fallbacks. The BACKEND should mirror these templates when
 * constructing FCM payloads.
 *
 * Supported events:
 *  1. SCHEME_JOIN      — User joined a scheme
 *  2. PAYMENT_SUCCESS  — Payment received successfully
 *  3. PAYMENT_FAILED   — Payment could not be processed
 *  4. SCHEME_MATURED   — Scheme completed / matured
 *  5. PIN_UPDATED      — Security PIN changed successfully
 */

export interface NotificationMessage {
  title: string;
  body: string;
}

// ─── Message Builders ─────────────────────────────────────────────────────────

export const NotificationMessages = {
  /**
   * Triggered when a user successfully joins a new scheme.
   *
   * @param schemeName  Display name of the scheme
   */
  schemeJoin: (schemeName: string): NotificationMessage => ({
    title: 'Scheme Joined! 🎉',
    body: `Successfully joined scheme ${schemeName}`,
  }),

  /**
   * Triggered when a payment instalment is received and confirmed.
   *
   * @param amount      Payment amount in INR (number)
   * @param schemeName  Display name of the scheme
   */
  paymentSuccess: (amount: number, schemeName: string): NotificationMessage => ({
    title: 'Payment Received ✅',
    body: `Payment of ₹${amount.toLocaleString('en-IN')} received for ${schemeName}`,
  }),

  /**
   * Triggered when a payment attempt fails (e.g. gateway error, insufficient funds).
   *
   * @param schemeName  Display name of the scheme
   */
  paymentFailed: (schemeName: string): NotificationMessage => ({
    title: 'Payment Failed ❌',
    body: `Payment failed for ${schemeName}. Please try again.`,
  }),

  /**
   * Triggered when a scheme reaches its final instalment / maturity.
   *
   * @param schemeName  Display name of the completed scheme
   */
  schemeCompleted: (schemeName: string): NotificationMessage => ({
    title: 'Scheme Completed 🏆',
    body: `Congratulations! Your scheme ${schemeName} is completed.`,
  }),

  /**
   * Triggered after the user successfully updates their security PIN.
   * Takes no parameters — the message is generic for security reasons.
   */
  pinUpdated: (): NotificationMessage => ({
    title: 'Security PIN Updated 🔒',
    body: 'Your security PIN was updated successfully.',
  }),
} as const;
