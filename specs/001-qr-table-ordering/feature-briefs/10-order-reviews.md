# Feature Brief 10: Order Reviews

## Goal

Allow the owning guest to submit one rating and optional comment for a completed order.

## Actors

Customer, admin reading review data where permitted.

## In Scope

- Review eligibility based on owner and completed status.
- Rating from 1 to 5 and optional comment up to 500 characters.
- Exactly one immutable MVP review per order.
- Vietnamese success and eligibility error states.
- Review summary available for later admin use.

## Acceptance Outcomes

- Owner can review a completed unreviewed order.
- Incomplete, rejected, foreign or already-reviewed orders are denied.
- Rating outside 1-5 and overlong comment are rejected.
- Retry cannot create duplicate reviews.
- No mock review is displayed as real customer data.

## Dependencies

Feature 09.

## Out of Scope

Anonymous-name selection, review editing, moderation workflow, image reviews and restaurant replies.
