# Feature Brief 12: Sales Dashboard and Reports

## Goal

Give admin accurate operational totals and item rankings based only on completed orders.

## Actors

Admin.

## In Scope

- Dashboard summary for recent order statuses.
- Daily, weekly, monthly and custom date-range report.
- Completed order count, revenue, average order value and top-selling item quantities.
- Empty-period state and responsive charts/tables.
- Consistent timezone and date-boundary rules.

## Acceptance Outcomes

- Only completed orders contribute to revenue.
- Totals match immutable order item snapshots for the selected period.
- Rejected/incomplete orders do not affect revenue.
- Empty periods show zero/empty data rather than errors.
- Non-admin users cannot access report data.

## Dependencies

Features 07 and 08.

## Out of Scope

Tax accounting, profit/cost analysis, inventory valuation, payroll and external BI export.
