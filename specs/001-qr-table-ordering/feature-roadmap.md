# Feature Decomposition Roadmap

The original `001-qr-table-ordering` specification is the product epic and scope boundary. It is not
implemented as one large feature. Each brief below is promoted to its own Spec Kit feature, planned,
tasked, implemented and converged independently.

## Delivery Order

| Order | Feature brief | Priority | Depends on | Release value |
|------:|---------------|----------|------------|---------------|
| 01 | [Project foundation](feature-briefs/01-project-foundation.md) | P1 | none | Runnable Vietnamese responsive web shell |
| 02 | [Staff authentication and roles](feature-briefs/02-staff-auth-roles.md) | P1 | 01 | Protected admin access |
| 03 | [Table and QR management](feature-briefs/03-table-qr-management.md) | P1 | 01, 02 | Active table URLs and downloadable QR codes |
| 04 | [Menu catalog management](feature-briefs/04-menu-catalog-management.md) | P1 | 01, 02 | Admin-managed categories, items and images |
| 05 | [Customer menu and cart](feature-briefs/05-customer-menu-cart.md) | P1 | 03, 04 | QR customer can browse and build a cart |
| 06 | [Order placement](feature-briefs/06-order-placement.md) | P1 | 05 | Trusted, correctly priced, duplicate-safe new orders |
| 07 | [Admin order management](feature-briefs/07-admin-order-management.md) | P1 | 02, 06 | Admin confirms/rejects, filters and completes orders |
| 09 | [Customer order tracking](feature-briefs/09-customer-order-tracking.md) | P2 | 06, 07 | Customer sees owned order progress |
| 10 | [Order reviews](feature-briefs/10-order-reviews.md) | P2 | 09 | One review per completed owned order |
| 11 | [In-app notifications](feature-briefs/11-in-app-notifications.md) | P3 | 01, 02 | Admin announcements and unread badge |
| 12 | [Sales dashboard and reports](feature-briefs/12-sales-dashboard-reports.md) | P3 | 07 | Completed-order revenue and item rankings |
| 13 | [Release security and testing](feature-briefs/13-release-security-testing.md) | P1 gate | 01-07, 09-12 | Verified rules, responsive UX and production deploy |

## Recommended Milestones

### Milestone A — Operational ordering MVP

Features 01-07. A customer can scan a table QR and place an order; admin confirms, prepares and
completes it. This is the first usable restaurant release.

### Milestone B — Customer visibility

Features 09-10. Customers track their own orders and review completed orders.

### Milestone C — Management tools

Features 11-12. Admin gains announcements and reporting.

### Milestone D — Production release

Feature 13. Security, performance, browser, responsive and deployment checks pass.

## Spec Kit Workflow Per Feature

Promote only one brief at a time:

```text
$speckit-specify <paste the selected feature brief goal and scope>
$speckit-plan
$speckit-tasks
$speckit-implement
$speckit-converge
```

Do not run `$speckit-tasks` on the original epic. The active next feature is **01 Project
foundation**.
