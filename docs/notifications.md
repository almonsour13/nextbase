# Notifications

Provider-neutral contracts are defined in `src/server/infrastructure/notifications`. Implement a `NotificationProvider` for the channels required by the consuming project and call `dispatchNotification` from a trusted server workflow.

The foundation persists in-app notifications through `createInAppNotification` and provides a recipient-scoped list helper. It does not send email, SMS, or push messages without a configured provider. Production delivery should use a durable queue, idempotency keys, retry/backoff, delivery status tracking, and an unsubscribe/consent policy appropriate to the channel.
