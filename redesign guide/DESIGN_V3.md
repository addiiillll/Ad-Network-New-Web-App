# DESIGN V3

## Design Tokens + Component Inventory

## Advertising Exchange Platform

Version: 3.0

---

1. SPACING TOKENS

---

Only these values are allowed.

space-1 = 4px
space-2 = 8px
space-3 = 12px
space-4 = 16px
space-6 = 24px
space-8 = 32px
space-12 = 48px
space-16 = 64px
space-24 = 96px
space-32 = 128px

Never use arbitrary spacing values.

---

2. BORDER RADIUS TOKENS

---

radius-sm = 8px

radius-md = 12px

radius-lg = 16px

radius-xl = 20px

Never exceed 20px.

---

3. BORDER SYSTEM

---

Default Border

1px

Dashboard Cards

1px

Tables

1px

Inputs

1px

Never use:

2px
3px

Unless focus state.

---

4. TYPOGRAPHY SCALE

---

Display XL

72px
700

Display Large

60px
700

Heading 1

48px
700

Heading 2

36px
700

Heading 3

30px
600

Heading 4

24px
600

Heading 5

20px
600

Body Large

18px
400

Body

16px
400

Small

14px
400

Caption

12px
500

---

5. BUTTON INVENTORY

---

PRIMARY

Filled

Brand Background

White Text

---

SECONDARY

Border

Transparent

---

GHOST

Transparent

Hover Surface

---

DESTRUCTIVE

Red Background

---

ICON BUTTON

Square

40x40

---

Button Heights

Small

36px

Medium

44px

Large

48px

---

6. BADGE SYSTEM

---

Success

Green

Warning

Amber

Error

Red

Neutral

Gray

Info

Blue

Height

24px

Radius

999px

---

7. INPUT SYSTEM

---

Height

44px

Radius

12px

Padding X

12px

Placeholder

Muted Text

Focus

2px Brand Ring

---

8. SELECTS

---

Same Height As Inputs

44px

Radius

12px

---

9. CHECKBOXES

---

16x16

Radius

4px

---

10. SWITCHES

---

Track

40x22

Thumb

18px

---

11. MODALS

---

Small

420px

Medium

520px

Large

720px

Radius

20px

Padding

24px

---

12. DRAWERS

---

Mobile Filters

Mobile Navigation

Mobile Forms

Use Vaul

---

13. CARD SYSTEM

---

Analytics Card

Metric
Trend
Period

---

Information Card

Title
Description

---

Action Card

Title
Description
CTA

---

Status Card

Status
Message

---

Padding

24px

Radius

16px

---

14. SIDEBAR

---

Expanded

280px

Collapsed

80px

---

Sections

Main

Management

Reports

Support

---

Sidebar Item Height

40px

---

15. TOPBAR

---

Height

72px

Contains

Search

Notifications

Theme Toggle

Profile Menu

---

16. TABLE SYSTEM

---

Header Height

48px

Row Height

52px

Cell Padding

16px

---

Table Actions

Always Right Aligned

---

17. CHART INVENTORY

---

Revenue Trend

Area Chart

---

Campaign Performance

Bar Chart

---

Traffic Sources

Pie Chart

---

Revenue Breakdown

Stacked Bar

---

Realtime Activity

Line Chart

---

18. SKELETON SYSTEM

---

Every Page Must Have

Page Skeleton

Card Skeleton

Table Skeleton

Chart Skeleton

---

19. TOAST SYSTEM

---

Success

Green Accent

Error

Red Accent

Warning

Amber Accent

Duration

4000ms

---

20. EMPTY STATES

---

Illustration

Title

Description

Primary CTA

---

21. ERROR STATES

---

Error Icon

Message

Retry

Support Link

---

22. PAGINATION

---

Height

36px

Radius

8px

---

23. COMMAND PALETTE

---

Ctrl + K

Search Everything

CMDK

---

24. LOADING STRATEGY

---

Use Skeletons

Avoid Spinners

Exception:

Payments

Exports

Uploads

---

25. LANDING PAGE COMPONENTS

---

Navbar

Hero

Trust Metrics

Feature Grid

How It Works

Publisher Section

Advertiser Section

Dashboard Preview

Testimonials

FAQ

Footer

---

26. AUTH COMPONENTS

---

Split Layout

Brand Side

Form Side

---

Form Width

420px

---

27. PUBLISHER COMPONENTS

---

Revenue Cards

Site Management

Ad Unit Manager

Reports

Payments

Support

---

28. ADVERTISER COMPONENTS

---

Campaign Manager

Creative Manager

Audience Manager

Analytics

Billing

---

29. MOBILE COMPONENTS

---

Bottom Drawer

Sticky CTA

Swipe Actions

Collapsible Tables

---

30. NEVER BUILD

---

Glass Cards

Gradient Buttons

Gradient Text

Floating Shapes

Random Illustrations

Animated Backgrounds

AI Generated Artwork

Inconsistent Shadows

Multiple Accent Colors

Multiple Icon Libraries

---

31. REQUIRED INSTALLS

---

Lenis

Smooth Scrolling

---

Already Present

Framer Motion

Radix

CMDK

Sonner

Recharts

Tabler Icons

---

32. COMPONENT APPROVAL RULE

---

Before creating any component ask:

Does it improve:

Trust
Revenue Visibility
Performance Visibility
User Efficiency

If no

Do not build it.

END V3
