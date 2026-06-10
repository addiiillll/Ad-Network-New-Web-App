# DESIGN SYSTEM

Project Type: Advertising Exchange Platform
Framework: Next.js 15 + Tailwind v4 + Radix UI
Theme Support: Light + Dark
Design Philosophy: Quiet Confidence

---

# BRAND POSITIONING

Avoid:

* AI gradients
* Glassmorphism
* Neon cyberpunk
* Startup template aesthetics

The platform should feel:

* Established
* Reliable
* Financial
* Analytical
* Premium

A publisher trusting us with traffic should feel the same confidence as opening Stripe.

---

# CORE DESIGN PRINCIPLE

Every screen must answer:

1. Where is traffic coming from?
2. Where is traffic going?
3. How much revenue is generated?

No decorative element should exist without purpose.

---

# BORDER RADIUS

xs: 6px
sm: 8px
md: 12px
lg: 16px
xl: 20px

Never exceed 20px.

Avoid pill-shaped SaaS cards.

---

# SHADOWS

Light:

shadow-sm
shadow-md

Dark:

Use borders instead of shadows.

---

# SPACING SCALE

4
8
12
16
24
32
48
64
96
128

No custom spacing values.

Entire application must use this scale.

---

# TYPOGRAPHY

Font:

Inter

Fallback:

system-ui

---

Display Hero

72px
Weight 700
Line Height 1.05

---

Section Heading

48px
Weight 700

---

Dashboard Heading

32px
Weight 600

---

Card Heading

18px
Weight 600

---

Body

16px
Weight 400

---

Caption

14px
Weight 400

---

Small Meta

12px
Weight 500

---

# COLOR SYSTEM

## LIGHT

Background:
#FAFAF8

Surface:
#FFFFFF

Surface Secondary:
#F5F5F3

Border:
#E4E4E1

Primary Text:
#0A0A0A

Secondary Text:
#525252

Muted Text:
#737373

Primary Brand:
#2E6BFF

Primary Hover:
#2458D6

Success:
#0F9D58

Warning:
#D97706

Danger:
#DC2626

---

## DARK

Background:
#09090B

Surface:
#111113

Surface Secondary:
#18181B

Border:
#27272A

Primary Text:
#FAFAFA

Secondary Text:
#D4D4D8

Muted Text:
#A1A1AA

Primary Brand:
#6D9DFF

Primary Hover:
#8FB4FF

Success:
#4ADE80

Warning:
#FBBF24

Danger:
#F87171

---

# LINK COLORS

Default:
Brand Color

Hover:
Underline

Visited:
Same as Default

Never use purple visited links.

---

# ICONOGRAPHY

Library:

Tabler Icons Only

Do not mix:

* Lucide
* Heroicons
* Feather

Use one family.

---

# BUTTONS

Height:

sm 36px
md 42px
lg 48px

Primary:

Filled

Secondary:

Border

Ghost:

Transparent

No gradients.

---

# LANDING PAGE

Max Width:

1280px

Content Width:

1180px

---

Hero Height:

90vh

---

Hero Layout

Left:
Message

Right:
Traffic Visualization

Never use dashboard screenshot in hero.

---

Hero Copy Structure

Eyebrow

Headline

Description

CTA

Trust Metric

---

Section Order

Hero

Social Proof

How Exchange Works

Publisher Benefits

Advertiser Benefits

Revenue Transparency

Dashboard Preview

FAQ

Footer

---

# UNIQUE VISUAL ELEMENT

Traffic Flow System

Animated dots moving through paths.

Used in:

Hero

Loading States

Dashboard

Empty States

This becomes brand identity.

---

# SCROLL ANIMATIONS

Use Framer Motion.

Duration:
0.4s

Easing:
easeOut

Distance:
24px

Avoid:

Parallax
Zoom
Rotate

---

# AUTH PAGES

Width:
420px

Centered

Split Layout:

Left:
Brand Story

Right:
Form

---

Auth Background

Subtle grid pattern

Opacity 3%

---

# DASHBOARD

Sidebar Width

280px

Collapsed

80px

---

Top Bar

72px

---

Card Padding

24px

---

Card Radius

16px

---

Dashboard Background

Surface Secondary

Cards on Surface

---

# DATA VISUALIZATION

Recharts

Rules:

No rainbow colors

Maximum:

Blue
Green
Amber
Red

Only.

---

Charts

No chart shadows.

No chart gradients.

---

# TABLES

Row Height

52px

Hover

Background Change Only

Never scale rows.

---

# EMPTY STATES

Illustration:
Traffic Flow Icon

Title

Description

CTA

---

# TOASTS

Sonner

Position:
Top Right

Radius:
12px

Duration:
4000ms

---

# MODALS

Max Width

520px

Radius

20px

Padding

24px

---

# ACCESSIBILITY

Minimum Contrast:

WCAG AA

Interactive Hit Area:

44px

Keyboard Navigation:

Required

Focus Ring:

2px Brand Color

---

# THINGS BANNED

Glassmorphism

Animated Gradients

Floating Random Shapes

AI Generated Illustrations

Overuse Of Blur

Neon Glow

Excessive Motion

Gradient Text

More Than Two Accent Colors

Multiple Icon Libraries

Inconsistent Radius

Inconsistent Spacing

Fake Analytics Data

Template Hero Sections

Everything must feel deliberate, financial, trustworthy, and operational.
