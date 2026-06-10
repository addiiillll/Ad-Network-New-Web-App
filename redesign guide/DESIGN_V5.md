# DESIGN V5

# UI ENGINEERING RULES

Version 5.0

Purpose:

Protect design consistency across the entire application.

This document overrides individual developer preferences.

---

1. DESIGN AUTHORITY

---

Single Source Of Truth

Design Tokens

↓

Base Components

↓

Composed Components

↓

Pages

---

Pages never define styles.

Pages compose components.

---

2. FOLDER STRUCTURE

---

src/

app/

components/

design-system/

layouts/

features/

hooks/

lib/

providers/

types/

---

Do not create:

components-v2

components-new

shared-components

misc

temp

---

3. DESIGN SYSTEM STRUCTURE

---

design-system/

button/

card/

input/

modal/

badge/

table/

tabs/

tooltip/

skeleton/

empty-state/

---

Every reusable component belongs here.

---

4. FEATURE STRUCTURE

---

features/

publisher/

advertiser/

campaigns/

sites/

reports/

billing/

settings/

---

Feature logic lives here.

---

5. PAGE RESPONSIBILITY

---

Pages only:

Fetch Data

Compose Sections

Handle Routing

---

Pages never:

Contain styling logic

Contain component variants

Contain duplicated UI

---

6. THEME ARCHITECTURE

---

Theme Variables

Global

---

No component-specific colors.

---

Everything references tokens.

---

7. COLOR RULE

---

Never use:

text-blue-500

bg-green-400

border-red-300

directly.

---

Always use:

semantic tokens.

---

Examples:

text-primary

bg-surface

border-default

---

8. COMPONENT RULE

---

If component appears twice:

Extract it.

---

If component appears three times:

Mandatory extraction.

---

9. CARD RULE

---

Only one base card.

---

Analytics Card

extends Card

---

Status Card

extends Card

---

Action Card

extends Card

---

Never create new card styling.

---

10. BUTTON RULE

---

One Button Component

Variants:

Primary

Secondary

Ghost

Destructive

---

No custom buttons.

---

11. INPUT RULE

---

One Input Component

---

One Textarea Component

---

One Select Component

---

No page-specific inputs.

---

12. MODAL RULE

---

All dialogs use Radix Dialog.

---

No custom modal implementation.

---

13. DRAWER RULE

---

All drawers use Vaul.

---

No exceptions.

---

14. TABLE RULE

---

Single Table System

---

Every table uses:

Sorting

Loading State

Empty State

Pagination

---

No raw HTML tables.

---

15. CHART RULE

---

Single Chart Wrapper

---

Recharts only.

---

Charts inherit tokens.

---

No inline colors.

---

16. ICON RULE

---

Tabler Only

---

Remove:

Lucide

---

Remove:

Any future icon library.

---

17. MOTION RULE

---

Single Motion Utility Layer

---

All animations originate here.

---

No inline animation values.

---

18. SPACING RULE

---

Only token spacing.

---

Never:

mt-[27px]

px-[19px]

gap-[13px]

---

Use scale only.

---

19. BORDER RULE

---

Only token radius.

---

Never:

rounded-[27px]

rounded-[35px]

---

20. SHADOW RULE

---

Only predefined shadows.

---

No custom shadows.

---

21. RESPONSIVE RULE

---

Breakpoints

sm

md

lg

xl

2xl

---

No custom media queries.

---

22. DASHBOARD SHELL

---

Single Dashboard Layout

---

Publisher Dashboard

Uses Shell

---

Advertiser Dashboard

Uses Shell

---

Admin Dashboard

Uses Shell

---

Never duplicate layout code.

---

23. SIDEBAR RULE

---

Single Sidebar Component

---

Data Driven

---

Menu configuration only.

---

24. TOPBAR RULE

---

Single Topbar Component

---

Shared globally.

---

25. EMPTY STATES

---

Single EmptyState Component

---

Variants:

No Data

No Results

No Sites

No Campaigns

---

26. ERROR STATES

---

Single ErrorState Component

---

Variants via props.

---

27. LOADING STATES

---

Single Skeleton Library

---

Page Skeleton

Card Skeleton

Table Skeleton

Chart Skeleton

---

28. ACCESSIBILITY RULE

---

Every component supports:

Keyboard Navigation

Focus States

ARIA Labels

Screen Readers

---

29. DARK MODE RULE

---

Dark First

---

Every component must support:

Dark

Light

before merge.

---

30. CODE REVIEW RULE

---

Reject PR if:

Hardcoded Colors

Hardcoded Radius

Hardcoded Shadows

Duplicate Components

Duplicate Layouts

Inline Animations

Inconsistent Spacing

---

31. PERFORMANCE RULE

---

Lazy Load:

Charts

Large Tables

Modals

---

Avoid:

Heavy animations

---

32. DESIGN TOKEN FILES

---

tokens/

colors.ts

spacing.ts

radius.ts

typography.ts

shadows.ts

motion.ts

z-index.ts

---

All values originate here.

---

33. COMPONENT INVENTORY

---

Allowed Components

Button

Input

Textarea

Select

Checkbox

Switch

Card

Badge

Modal

Drawer

Tabs

Tooltip

Dropdown

Table

Chart

Skeleton

EmptyState

ErrorState

CommandPalette

---

Any new component requires review.

---

34. AI CODING RULE

---

When generating code:

Never invent styles.

Always consume tokens.

Always use design-system components.

---

Design consistency is more important than speed.

---

35. FINAL PRINCIPLE

---

The platform should feel like it was built by one team, one designer, and one vision.

Even if 100 developers contribute.

END V5
