# Feature Brief 11: In-App Notifications

## Goal

Let admin publish website announcements and let users see an accurate unread badge.

## Actors

Admin, customer.

## In Scope

- Admin create, publish and unpublish announcement.
- Audience selection for customers or staff groups.
- Notification list ordered newest first.
- Per-user/session read state and unread badge count.
- Vietnamese empty/loading/error states.

## Acceptance Outcomes

- Published notification reaches the selected audience only.
- New unread notification increases the badge exactly once.
- Opening/marking it read decreases the badge without changing other users.
- Draft/unpublished notifications remain admin-only.
- Unauthorized users cannot publish or edit notifications.

## Dependencies

Features 01 and 02; customer audience also uses the session model from Feature 05.

## Out of Scope

SMS, email, native push notifications, scheduled campaigns and marketing automation.
