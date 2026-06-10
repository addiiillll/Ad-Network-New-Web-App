# DESIGN V2

Version: 2.0
Project: Advertising Exchange Platform
Framework: Next.js 15
Design Goal: Industry-Leading Ad Exchange Experience

---

1. PRODUCT IDENTITY

---

This is not an ad network.

This is a marketplace connecting:

Publishers
↕
Advertising Exchange
↕
Advertisers

Core Product Values:

Trust
Transparency
Revenue
Performance
Scale

Every screen must reinforce these values.

---

2. GRID SYSTEM

---

Container Width

1440px

Content Width

1280px

Dashboard Width

100%

Page Padding Desktop

32px

Page Padding Tablet

24px

Page Padding Mobile

16px

---

3. LAYOUT HIERARCHY

---

LANDING

Navbar

Hero

Trust Metrics

Publisher Journey

Advertiser Journey

How Exchange Works

Revenue Examples

Platform Preview

Testimonials

FAQ

Footer

---

4. NAVBAR

---

Height

72px

Left

Logo

Center

Publishers
Advertisers
Pricing
Resources

Right

Login

Get Started

Navbar Background

Transparent

Scroll State

Surface Background
Border Bottom

---

5. HERO

---

Height

90vh

Layout

6 Columns Text

6 Columns Visualization

Headline Width

Maximum 12 words

Example

Monetize Every Impression.
Reach Every Audience.

Never use marketing buzzwords.

---

6. HERO VISUALIZATION

---

NOT:

Dashboard Screenshot

Instead:

Traffic Flow Engine

Publisher Nodes

Advertiser Nodes

Moving Data Packets

Revenue Counters

Live Fill Rate

This becomes the signature visual.

---

7. MOTION SYSTEM

---

Motion Levels

Level 1

Hover

150ms

Level 2

Section Reveal

400ms

Level 3

Route Transition

500ms

Maximum Motion Duration

700ms

Anything above feels sluggish.

---

8. COMPONENT SYSTEM

---

Card

Padding 24

Radius 16

Border 1px

No Shadow Dark Mode

Minimal Shadow Light Mode

---

Metric Card

Large Value

Small Label

Trend Indicator

---

Action Card

Title

Description

Primary CTA

---

9. PUBLISHER DASHBOARD

---

Purpose:

Revenue Optimization

Dashboard Order

Revenue Today

Revenue Trend

Impressions

Fill Rate

eCPM

Top Ad Units

Recent Activity

Announcements

---

Sidebar

Overview

Sites

Ad Units

Revenue

Payments

Reports

Support

Settings

---

10. ADVERTISER DASHBOARD

---

Purpose:

Campaign Performance

Dashboard Order

Spend Today

CTR

Conversions

Campaign Health

Audience Reach

Top Creatives

Recent Activity

---

Sidebar

Overview

Campaigns

Creatives

Audiences

Analytics

Billing

Support

Settings

---

11. DASHBOARD DENSITY

---

Avoid enterprise clutter.

Maximum:

4 cards per row

Desktop

2 cards

Tablet

1 card

Mobile

---

12. TABLE DESIGN

---

Header Height

48px

Row Height

52px

Padding

16px

Hover

Background Change

No animations

---

13. SEARCH EXPERIENCE

---

Global Command Menu

Ctrl + K

Powered by CMDK

Search:

Campaigns

Publishers

Sites

Reports

Settings

---

14. FILTER SYSTEM

---

Every dashboard page:

Search

Date Range

Status Filter

Export Button

Same location.

No exceptions.

---

15. FORMS

---

Label

Above Field

Gap

8px

Input Height

44px

Textarea Height

120px

Validation

Inline

Not Toast

---

16. EMPTY STATES

---

Every Empty State Contains

Illustration

Title

Description

Primary Action

Secondary Link

Never show blank tables.

---

17. LOADING STATES

---

Use Skeletons

Never Use Spinners

Except:

File Upload

Payment Processing

Report Generation

---

18. CHART SYSTEM

---

Revenue

Blue

Success

Green

Warnings

Amber

Errors

Red

No Other Colors

---

19. DARK MODE

---

Dark Mode Is Primary

Design Dark First

Then Adapt To Light

Most users:

Developers
Publishers
Advertisers

Will spend hours inside dashboard.

Dark mode fatigue matters.

---

20. LIGHT MODE

---

Warm White

Not Pure White

Background

#FAFAF8

Avoid

#FFFFFF page backgrounds

---

21. LOGO SYSTEM

---

Logo Concept

Network Node

Revenue Flow

Connected Exchange

No generic rocket.

No generic lightning.

No AI sparkle.

---

22. ICON USAGE

---

Tabler Icons Only

Stroke

1.75

Consistent Everywhere

---

23. SCROLL EXPERIENCE

---

Install:

Lenis

Smooth Scroll

Desktop Only

Disable Mobile

---

24. ACCESSIBILITY

---

Keyboard First

Visible Focus States

ARIA Labels

Semantic HTML

Target Size

44px

---

25. MOBILE STRATEGY

---

Mobile First Dashboard

Bottom Drawer Filters

Collapsible Sidebar

Sticky Actions

Large Tap Targets

---

26. BRAND DIFFERENTIATOR

---

Every page should visually communicate:

Traffic Moving Through A Network

Not:

Generic SaaS Dashboard

Not:

Analytics Tool

Not:

Marketing Website

The platform should feel like a living exchange.

---

27. DESIGN REVIEW CHECKLIST

---

Before merging any page:

Spacing Uses Design Scale

Correct Radius

Correct Typography

Correct Motion

Dark Mode Checked

Light Mode Checked

Mobile Checked

Tablet Checked

Accessibility Checked

Loading State Exists

Empty State Exists

Error State Exists

Success State Exists

If any answer is NO

Page is not production ready.

---

28. FUTURE PREMIUM FEATURES

---

World Map Traffic View

Live Bid Stream

Revenue Heatmap

Realtime Impression Counter

Publisher Health Score

Advertiser Quality Score

These should become flagship visuals.

---

END
