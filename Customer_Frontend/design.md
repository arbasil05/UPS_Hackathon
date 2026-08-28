---
version: "alpha"

name: "UPS Smart Billing Portal"

description: >
  Enterprise-grade customer billing dashboard for invoice management,
  payments, and account information.

colors:
  background: "#0F172A"
  surface: "#1E293B"
  surfaceElevated: "#273449"

  primary: "#3B82F6"
  primaryHover: "#2563EB"

  success: "#22C55E"
  warning: "#F59E0B"
  danger: "#EF4444"

  textPrimary: "#F8FAFC"
  textSecondary: "#CBD5E1"
  textMuted: "#94A3B8"

  border: "#334155"

typography:
  fontFamily: "Inter, sans-serif"

  h1:
    fontSize: "34px"
    fontWeight: 700

  h2:
    fontSize: "26px"
    fontWeight: 700

  h3:
    fontSize: "20px"
    fontWeight: 600

  body:
    fontSize: "15px"
    fontWeight: 400

  small:
    fontSize: "13px"
    fontWeight: 400

rounded:
  sm: "8px"
  md: "12px"
  lg: "18px"

spacing:
  xs: "4px"
  sm: "8px"
  md: "16px"
  lg: "24px"
  xl: "32px"

components:

  sidebar:
    width: "260px"

  summary-card:
    radius: "{rounded.lg}"

  invoice-table:
    radius: "{rounded.lg}"

  button:
    radius: "{rounded.md}"

  input:
    radius: "{rounded.md}"

---

# Overview

UPS Smart Billing Portal is an enterprise billing application focused on
clarity, speed, and invoice management.

Unlike analytics dashboards, this application should prioritize invoices,
payments, and billing actions over charts or business intelligence widgets.

The interface should feel trustworthy, lightweight, and professional.

---

# Design Philosophy

This product is used by customers to monitor invoices and download billing
documents quickly.

Every screen should answer these questions immediately:

- What do I owe?
- Which invoices are pending?
- How do I download my invoice?
- Where can I update my account?

Avoid unnecessary visual noise.

The dashboard should feel calm and organized rather than data-heavy.

---

# Layout

The application uses a two-column desktop layout.

```
┌──────────────┬───────────────────────────────────────────────┐
│              │ Header                                        │
│              ├───────────────────────────────────────────────┤
│              │ Summary Cards                                │
│ Sidebar      ├───────────────────────────────────────────────┤
│ Navigation   │ Invoice Filters                              │
│              ├───────────────────────────────────────────────┤
│              │ Invoice Table                                │
│              ├───────────────────────────────────────────────┤
│              │ Pagination                                   │
└──────────────┴───────────────────────────────────────────────┘
```

Navigation remains fixed while the content scrolls.

---

# Sidebar

Contains:

- UPS Billing logo
- Dashboard
- Invoices
- My Profile

Bottom aligned:

- Logout

The active page should have a blue filled background.

Inactive items use muted text with subtle hover transitions.

---

# Header

Left section:

Large greeting.

Example

> Good Morning, John

Small subtitle

> Manage your invoices and billing information from one place.

Right section:

Only a Light/Dark Theme Toggle.

Never place global actions in the header.

Do NOT include:

- Download Statement
- Download All
- Export All
- Print All
- Global PDF buttons

---

# Summary Cards

Display four cards.

## Outstanding Amount

Shows:

- Total outstanding balance
- Pending invoice count

Accent: Blue

---

## Total Paid

Shows:

- Lifetime paid amount
- Paid invoice count

Accent: Green

---

## Overdue Amount

Shows:

- Total overdue balance
- Overdue invoice count

Accent: Red

---

## Total Invoices

Shows:

- Invoice count
- Current year label

Accent: Blue

---

# Invoice Management

The primary feature of the dashboard.

Replace traditional dashboard charts with an invoice management workspace.

Invoices occupy approximately 70–80% of the available screen width.

---

# Invoice Filters

Located above the invoice table.

Include:

- Search box
- Status dropdown
- From Date
- To Date
- Reset Filters

Search should filter by:

- Invoice Number
- Description

Status options:

- All
- Paid
- Pending
- Overdue

---

# Invoice Table

Columns

- Invoice Number
- Issue Date
- Due Date
- Amount
- Status
- Description
- Actions

Rows should have subtle hover states.

Maintain generous row spacing for readability.

---

# Status Badges

Paid

- Green background
- Green text

Pending

- Amber background
- Amber text

Overdue

- Red background
- Red text

Badges should be rounded and compact.

---

# Invoice Actions

Every invoice row must contain independent actions.

Include:

- View Invoice
- Download Invoice PDF

Downloads are always performed per invoice.

Never provide:

- Download Statement
- Download All
- Export All

There is intentionally no global invoice download.

---

# Pagination

Bottom left

Showing 1–10 of 48 invoices

Bottom right

- Previous
- Page Numbers
- Next

Rounded pagination controls.

---

# Component Guidelines

Cards

- Elevated surfaces
- Thin borders
- Large rounded corners
- Consistent internal padding

Buttons

- Blue primary buttons
- Soft hover animation
- Medium border radius

Inputs

- Filled dark surfaces
- Visible focus state
- Rounded corners

Tables

- Spacious rows
- Sticky header
- Hover highlight
- Responsive horizontal scrolling on smaller screens

---

# Motion

Animations should be subtle.

Use:

- 150–250ms transitions
- Smooth hover elevation
- Fade-in page transitions

Avoid:

- Bounce
- Elastic motion
- Excessive scaling
- Flashing animations

---

# Accessibility

Maintain WCAG AA contrast.

Support:

- Keyboard navigation
- Visible focus outlines
- Screen reader labels
- Responsive layouts

---

# Do

- Build for enterprise users
- Keep layouts clean
- Use whitespace generously
- Prioritize invoice readability
- Make actions obvious
- Keep interactions fast

---

# Don't

- Do not use charts
- Do not use glassmorphism
- Do not use neon colors
- Do not use floating widgets
- Do not clutter the header
- Do not add unnecessary gradients
- Do not add decorative illustrations
- Do not include global invoice download actions