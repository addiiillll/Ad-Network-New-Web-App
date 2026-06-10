# IMPLEMENTATION.md

Source documents:

- `redesign guide/DESIGN_V1.md`
- `redesign guide/DESIGN_V2.md`
- `redesign guide/DESIGN_V3.md`
- `redesign guide/DESIGN_V4.md`
- `redesign guide/DESIGN_V5.md`

Purpose: define the complete page inventory and implementation contract for the advertising exchange redesign.

This is not code. This document defines what must be built, how each page is structured, which design-system components it uses, and how each page behaves across responsive, loading, empty, error, and success states.

---

## Global Implementation Rules

### Product Positioning

The product is an advertising exchange marketplace connecting publishers, the exchange, and advertisers. Every page must reinforce trust, transparency, revenue, performance, and scale.

Every product screen must answer:

- Where is traffic coming from?
- Where is traffic going?
- How much revenue, spend, or performance value is being generated?

### Visual Language

The signature visual system is the Flow Grid:

- Connected nodes.
- Connected pathways.
- Subtle moving particles.
- Traffic, request, revenue, and event flow.

Flow Grid appears in:

- Hero.
- Loading states.
- Empty states.
- Dashboard overview surfaces.
- Auth pages.
- 404 and system pages.

Flow Grid must never flash, pulse, glow, bounce, rotate, zoom, or behave playfully. It must be slow, subtle, directional, operational, and mature.

### Hard Visual Rules

Do not use:

- Glassmorphism.
- Animated gradients.
- Gradient text.
- Gradient buttons.
- Neon glow.
- Floating random shapes.
- Decorative blobs.
- Generic SaaS illustrations.
- AI-generated characters.
- Dashboard screenshots in the hero.
- Multiple icon libraries.
- Hardcoded colors.
- Hardcoded spacing.
- Hardcoded radius.
- Inline animation values.

### Technical Design Rules

Pages only:

- Fetch data.
- Compose sections.
- Handle routing.

Pages never:

- Define custom visual styling.
- Define component variants.
- Duplicate reusable UI.

All reusable UI belongs in the design system. All colors, spacing, radius, typography, shadows, motion, and z-index values originate from tokens.

### Required Shared Components

Base components:

- Button.
- IconButton.
- Input.
- Textarea.
- Select.
- Checkbox.
- Switch.
- Card.
- Badge.
- Modal.
- Drawer.
- Tabs.
- Tooltip.
- Dropdown.
- Table.
- Chart.
- Skeleton.
- EmptyState.
- ErrorState.
- CommandPalette.

Layout components:

- MarketingLayout.
- AuthLayout.
- DashboardShell.
- Sidebar.
- Topbar.
- PageHeader.
- SectionHeader.
- FilterToolbar.

Brand components:

- FlowGrid.
- FlowIcon.
- FlowSkeleton.
- TrafficFlowHero.

Dashboard components:

- MetricCard.
- TrendIndicator.
- ActivityFeed.
- AnnouncementPanel.
- StatusHealth.
- ChartPanel.
- DataTable.

### Global Responsive Rules

Breakpoints use only standard Tailwind breakpoints:

- `sm`
- `md`
- `lg`
- `xl`
- `2xl`

No custom media queries.

Page padding:

- Desktop: `32px`.
- Tablet: `24px`.
- Mobile: `16px`.

Dashboard:

- Desktop: persistent sidebar, topbar, content grid.
- Tablet: collapsed sidebar or drawer navigation depending on available width.
- Mobile: drawer navigation, bottom drawer filters, one-column content, sticky primary actions where useful.

Tables:

- Desktop: full table with sorting, pagination, loading, empty, and error states.
- Tablet: lower-priority columns hide or move into row detail.
- Mobile: responsive row summaries or horizontal scroll only when comparison is essential.

Motion:

- Hover: `150ms`.
- Section reveal: `400ms`.
- Route transition: `500ms`.
- Maximum duration: `700ms`.
- Reduced-motion users receive static Flow Grid and no smooth scrolling.

### Global Accessibility Rules

Every page must include:

- Semantic landmarks.
- One `h1`.
- Logical heading order.
- Keyboard navigation.
- Visible `2px` brand focus ring.
- `44px` minimum interactive hit area.
- WCAG AA contrast.
- Accessible names for icon-only actions.
- Reduced-motion support.

Decorative Flow Grid visuals must be hidden from assistive technology. Informative visualizations must include text summaries.

---

## Public Marketing Pages

### 1. Landing Page

| Requirement | Definition |
|---|---|
| Purpose | Introduce the exchange, explain traffic flow, build trust, and route publishers and advertisers toward signup or contact. |
| Layout | MarketingLayout with transparent navbar that gains surface background and bottom border on scroll. Section order: Hero, Trust Metrics, How Exchange Works, Publisher Journey, Advertiser Journey, Revenue Transparency, Platform Preview, Testimonials, FAQ, Footer. Hero uses 6-column copy and 6-column TrafficFlowHero on desktop. |
| Components used | Navbar, Button, FlowGrid, TrafficFlowHero, MetricCard, Card, SectionHeader, Tabs or segmented publisher/advertiser content, ChartPanel, FAQ accordion, Footer. |
| Responsive behavior | Desktop uses split hero. Tablet stacks sections with visualization below copy. Mobile prioritizes headline, CTA, trust metric, then simplified Flow Grid. Navbar becomes drawer menu. Hero must not force cramped `90vh` on small screens. |
| Loading state | Page shell skeleton, FlowSkeleton in hero visual area, card skeletons for trust metrics and preview panels. |
| Empty state | If testimonials, metrics, or preview data are unavailable, show branded EmptyState with FlowIcon and omit fake analytics. |
| Error state | Show ErrorState inline for failed dynamic sections; landing shell, hero, and core CTAs remain usable. |
| Success state | CTA clicks route to signup/contact; newsletter or lead capture shows Sonner success toast and inline confirmation. |

### 2. Publishers Page

| Requirement | Definition |
|---|---|
| Purpose | Explain publisher value: revenue routing, fill rate, ad unit control, payments, and transparent reporting. |
| Layout | MarketingLayout with hero, publisher benefits, site/ad unit workflow, revenue examples, dashboard preview, FAQ, CTA band, footer. |
| Components used | Navbar, FlowGrid, Button, Card, MetricCard, ChartPanel, StepList, FAQ accordion, Footer. |
| Responsive behavior | Desktop uses alternating content and Flow Grid diagrams. Mobile uses single-column workflow cards and sticky CTA after first scroll. |
| Loading state | Skeletons for metrics, revenue example chart, and dashboard preview. |
| Empty state | If revenue examples are unavailable, show EmptyState explaining examples are not loaded and keep CTA visible. |
| Error state | Inline ErrorState for failed charts or examples with Retry. |
| Success state | Signup/contact CTA confirms navigation or lead submission. |

### 3. Advertisers Page

| Requirement | Definition |
|---|---|
| Purpose | Explain advertiser value: reach, campaign performance, audience access, conversion tracking, and spend transparency. |
| Layout | MarketingLayout with hero, advertiser journey, campaign performance preview, audience reach section, creative workflow, FAQ, CTA band, footer. |
| Components used | Navbar, FlowGrid, Button, Card, MetricCard, ChartPanel, StepList, Badge, FAQ accordion, Footer. |
| Responsive behavior | Desktop uses two-column campaign flow diagrams. Tablet and mobile stack sections; campaign cards become row summaries. |
| Loading state | Skeletons for reach metrics, chart previews, and campaign cards. |
| Empty state | If preview examples are unavailable, show FlowIcon EmptyState and avoid fake data. |
| Error state | Inline ErrorState for failed preview modules. |
| Success state | Signup/contact CTA confirms navigation or lead submission. |

### 4. Pricing Page

| Requirement | Definition |
|---|---|
| Purpose | Explain marketplace pricing, platform fees, billing models, and expected payment/revenue transparency. |
| Layout | MarketingLayout with pricing hero, publisher fee model, advertiser billing model, comparison table, FAQ, CTA. |
| Components used | Navbar, Card, Table, Badge, Button, FAQ accordion, Tooltip, Footer. |
| Responsive behavior | Desktop comparison table. Tablet reduces columns. Mobile converts pricing comparison into stacked cards with preserved labels. |
| Loading state | TableSkeleton and CardSkeleton for pricing modules. |
| Empty state | If pricing is not publicly available, show contact-sales EmptyState with primary CTA. |
| Error state | Inline ErrorState for failed pricing content. |
| Success state | Contact-sales form or CTA shows confirmation. |

### 5. Resources Index

| Requirement | Definition |
|---|---|
| Purpose | Provide educational content, product updates, case studies, and exchange guidance. |
| Layout | MarketingLayout with page header, filter toolbar, featured resource, resource grid, newsletter/footer CTA. |
| Components used | Navbar, PageHeader, FilterToolbar, Input, Select, Card, Badge, Pagination, EmptyState, Footer. |
| Responsive behavior | Desktop 3-column grid. Tablet 2-column. Mobile 1-column with filters in drawer. |
| Loading state | PageSkeleton and CardSkeleton grid. |
| Empty state | No resources or no filtered results uses EmptyState with clear filters action. |
| Error state | ErrorState with Retry. |
| Success state | Newsletter signup or saved filter action confirms via toast and inline message. |

### 6. Resource Detail

| Requirement | Definition |
|---|---|
| Purpose | Present long-form educational or product content with clear related navigation. |
| Layout | MarketingLayout with article header, content column, optional sidebar/table of contents, related resources, footer. |
| Components used | Navbar, Badge, Card, Button, SectionHeader, Footer. |
| Responsive behavior | Desktop content max-width for readability with optional sidebar. Tablet and mobile collapse sidebar below article header. |
| Loading state | ArticleSkeleton with title, metadata, and paragraph blocks. |
| Empty state | If article is unpublished or unavailable, show EmptyState with resources index CTA. |
| Error state | ErrorState with Retry and resources index link. |
| Success state | Share/copy link action confirms with toast. |

### 7. Contact Sales

| Requirement | Definition |
|---|---|
| Purpose | Capture qualified publisher or advertiser leads. |
| Layout | MarketingLayout split between trust/value copy and form card. Flow Grid background at low opacity. |
| Components used | Navbar, Card, Input, Textarea, Select, Button, Checkbox, FlowGrid, Footer. |
| Responsive behavior | Desktop split layout. Tablet and mobile stack value copy above form. Submit remains visible after form completion. |
| Loading state | Form controls show disabled loading state during submit. |
| Empty state | Not applicable for form content; if metadata options fail, show inline EmptyState for unavailable options. |
| Error state | Inline field validation; form-level ErrorState for submit failure. No validation-only toast. |
| Success state | Inline success confirmation and Sonner success toast. |

### 8. Legal Page

| Requirement | Definition |
|---|---|
| Purpose | Present Terms, Privacy, Cookie Policy, DPA, and related legal content. |
| Layout | MarketingLayout with simple document header, prose content, last updated metadata, footer. |
| Components used | Navbar, SectionHeader, Footer. |
| Responsive behavior | Single readable column at all sizes with constrained width. |
| Loading state | ArticleSkeleton. |
| Empty state | EmptyState with support/contact link if document is unavailable. |
| Error state | ErrorState with Retry. |
| Success state | Not applicable except copy-link confirmation. |

### 9. Status Page Link / Status Overview

| Requirement | Definition |
|---|---|
| Purpose | Communicate platform availability and incident state. |
| Layout | MarketingLayout with current status summary, incident list, component uptime cards. |
| Components used | Navbar, StatusHealth, Card, Badge, Table, EmptyState, Footer. |
| Responsive behavior | Desktop card grid and incident table. Mobile stacks components and converts incident rows into summaries. |
| Loading state | CardSkeleton and TableSkeleton. |
| Empty state | No incidents shows Healthy/Flowing EmptyState. |
| Error state | ErrorState with Retry and support link. |
| Success state | Subscription to status updates confirms inline or via toast. |

---

## Auth Pages

### 10. Login

| Requirement | Definition |
|---|---|
| Purpose | Authenticate existing users. |
| Layout | AuthLayout split: left animated Flow Grid brand panel, right centered `420px` form. |
| Components used | FlowGrid, Card, Input, Button, Checkbox, Link, ErrorState. |
| Responsive behavior | Desktop split layout. Tablet/mobile hide or compress brand panel above form; form remains full-width within padding. |
| Loading state | Button loading state during submit; no page spinner. |
| Empty state | Not applicable. |
| Error state | Inline field errors and form-level authentication error. |
| Success state | Redirect to correct dashboard; optional success toast only after route if useful. |

### 11. Signup

| Requirement | Definition |
|---|---|
| Purpose | Create publisher or advertiser account. |
| Layout | AuthLayout split with Flow Grid brand panel and `420px` form. Role selection appears before or inside form. |
| Components used | FlowGrid, Card, Input, Select or Tabs, Checkbox, Button, Link, ErrorState. |
| Responsive behavior | Same as Login. Role options become stacked cards on mobile. |
| Loading state | Form skeleton if invite or plan data loads; submit button loading state during account creation. |
| Empty state | If role selection metadata is unavailable, show inline EmptyState with Retry. |
| Error state | Inline validation and form-level account creation error. |
| Success state | Route to email verification or onboarding with success confirmation. |

### 12. Forgot Password

| Requirement | Definition |
|---|---|
| Purpose | Request password reset email. |
| Layout | AuthLayout with focused single form. |
| Components used | FlowGrid, Card, Input, Button, Link. |
| Responsive behavior | Same as Login, with compact form. |
| Loading state | Submit button loading state. |
| Empty state | Not applicable. |
| Error state | Inline email validation and form-level request error. |
| Success state | Inline confirmation that reset instructions were sent. |

### 13. Reset Password

| Requirement | Definition |
|---|---|
| Purpose | Set a new password from a reset token. |
| Layout | AuthLayout with password form and token validation state. |
| Components used | FlowGrid, Card, Input, Button, ErrorState. |
| Responsive behavior | Same as Login. |
| Loading state | PageSkeleton while validating token; button loading during submit. |
| Empty state | Not applicable. |
| Error state | Invalid/expired token ErrorState with request-new-link CTA. |
| Success state | Inline success and CTA to login. |

### 14. Email Verification

| Requirement | Definition |
|---|---|
| Purpose | Confirm user email and allow resend. |
| Layout | AuthLayout with centered status card. |
| Components used | FlowGrid, Card, Button, EmptyState, ErrorState. |
| Responsive behavior | Single-column card on tablet/mobile. |
| Loading state | Status skeleton while verification is checked. |
| Empty state | Pending verification state with resend CTA. |
| Error state | Expired or invalid verification token ErrorState. |
| Success state | Success card and continue CTA. |

### 15. Invite Acceptance

| Requirement | Definition |
|---|---|
| Purpose | Let invited team members accept organization access. |
| Layout | AuthLayout with invite summary and account creation/login branch. |
| Components used | FlowGrid, Card, Badge, Input, Button, ErrorState. |
| Responsive behavior | Invite summary stacks above form on mobile. |
| Loading state | InviteSkeleton while validating token. |
| Empty state | Not applicable. |
| Error state | Invalid, expired, or already accepted invite ErrorState. |
| Success state | Accepted invite confirmation and redirect to dashboard. |

### 16. Two-Factor Authentication

| Requirement | Definition |
|---|---|
| Purpose | Verify second authentication factor. |
| Layout | AuthLayout with compact verification form. |
| Components used | Card, Input, Button, Link, ErrorState. |
| Responsive behavior | Single-column form at all sizes. |
| Loading state | Button loading during verification. |
| Empty state | Not applicable. |
| Error state | Inline invalid code error; form-level lockout error if needed. |
| Success state | Redirect to dashboard. |

### 17. Session Expired

| Requirement | Definition |
|---|---|
| Purpose | Explain session timeout and return user to login. |
| Layout | AuthLayout with centered status card. |
| Components used | FlowGrid, Card, Button. |
| Responsive behavior | Single-column card. |
| Loading state | Not applicable. |
| Empty state | Not applicable. |
| Error state | Not applicable. |
| Success state | Login CTA routes to authentication. |

---

## Onboarding Pages

### 18. Role Selection

| Requirement | Definition |
|---|---|
| Purpose | Determine whether the user is onboarding as publisher, advertiser, or both if supported. |
| Layout | DashboardShell or AuthLayout onboarding shell with two or three action cards. |
| Components used | Card, Button, Badge, FlowGrid, StepIndicator. |
| Responsive behavior | Desktop horizontal cards. Tablet/mobile stacked cards. |
| Loading state | CardSkeleton while account state loads. |
| Empty state | EmptyState if no onboarding path is available. |
| Error state | ErrorState if account state fails to load. |
| Success state | Selected role is saved and user advances to next onboarding page. |

### 19. Publisher Onboarding

| Requirement | Definition |
|---|---|
| Purpose | Collect publisher business details and prepare first site connection. |
| Layout | Onboarding shell with stepper, form panel, help panel, and sticky continue action. |
| Components used | Input, Select, Textarea, Button, Card, StepIndicator, ErrorState. |
| Responsive behavior | Desktop form plus side help. Mobile single column with sticky bottom action. |
| Loading state | FormSkeleton while existing data loads. |
| Empty state | Not applicable. |
| Error state | Inline field validation and form-level save error. |
| Success state | Saved step confirmation and progress to site verification. |

### 20. Advertiser Onboarding

| Requirement | Definition |
|---|---|
| Purpose | Collect advertiser business details and prepare billing/campaign setup. |
| Layout | Onboarding shell with stepper, form panel, help panel, and sticky continue action. |
| Components used | Input, Select, Textarea, Button, Card, StepIndicator, ErrorState. |
| Responsive behavior | Same as Publisher Onboarding. |
| Loading state | FormSkeleton while existing data loads. |
| Empty state | Not applicable. |
| Error state | Inline field validation and form-level save error. |
| Success state | Saved step confirmation and progress to billing or campaign setup. |

### 21. Site Verification

| Requirement | Definition |
|---|---|
| Purpose | Verify publisher site/domain ownership. |
| Layout | Onboarding shell with verification method tabs, instruction card, code panel, status card. |
| Components used | Tabs, Card, CodePanel, Button, Badge, StatusHealth, ErrorState. |
| Responsive behavior | Desktop tabs and side status. Mobile stacks method, instructions, and status. |
| Loading state | Skeleton for verification status. |
| Empty state | EmptyState if no site has been added yet, with add-site CTA. |
| Error state | Verification failed ErrorState with retry and support link. |
| Success state | Verified status badge and continue CTA. |

### 22. Billing Setup

| Requirement | Definition |
|---|---|
| Purpose | Add payment method for advertiser billing or payout details for publisher payments. |
| Layout | Onboarding shell with secure form, summary card, compliance notes. |
| Components used | Card, Input, Select, Button, Badge, ErrorState. |
| Responsive behavior | Desktop form plus summary. Mobile single column with sticky submit. |
| Loading state | FormSkeleton; submit loading for payment processing exception. |
| Empty state | EmptyState if billing provider configuration is unavailable. |
| Error state | Inline field errors and provider error panel. |
| Success state | Payment or payout method added confirmation. |

### 23. First Campaign Setup

| Requirement | Definition |
|---|---|
| Purpose | Help advertisers create their first campaign. |
| Layout | Onboarding wizard with campaign basics, audience, budget, creative, and review steps. |
| Components used | StepIndicator, Input, Select, Textarea, Card, Button, CreativePreview, ErrorState. |
| Responsive behavior | Desktop two-column form/review. Mobile one-column with sticky next action. |
| Loading state | Skeletons for audiences, creatives, and budget defaults. |
| Empty state | EmptyState for no creatives or no audiences with create CTA. |
| Error state | Inline validation and step-level ErrorState. |
| Success state | Campaign created or submitted for review confirmation. |

---

## Publisher Dashboard Pages

### 24. Publisher Overview

| Requirement | Definition |
|---|---|
| Purpose | Show revenue optimization summary and operational health. |
| Layout | DashboardShell with PageHeader, metric grid, revenue trend, top ad units, recent activity, announcements. |
| Components used | MetricCard, TrendIndicator, ChartPanel, DataTable, ActivityFeed, AnnouncementPanel, FilterToolbar. |
| Responsive behavior | Desktop metric grid up to 4 cards, charts in 2-column layout. Tablet 2-column metrics. Mobile 1-column with filters in bottom drawer. |
| Loading state | PageSkeleton, CardSkeleton, ChartSkeleton, TableSkeleton. |
| Empty state | EmptyState if no sites or ad units exist, with connect-site CTA. |
| Error state | Page-level ErrorState for failed overview; individual panel errors where partial data loads. |
| Success state | Saved filters, exports, or resolved announcements confirm via toast. |

### 25. Publisher Sites List

| Requirement | Definition |
|---|---|
| Purpose | Manage connected publisher sites and their verification/traffic state. |
| Layout | DashboardShell with PageHeader, FilterToolbar, sites table, add-site action. |
| Components used | DataTable, Badge, StatusHealth, Button, Modal or Drawer, EmptyState, ErrorState. |
| Responsive behavior | Desktop table. Tablet hides low-priority metrics. Mobile row summaries with actions menu. |
| Loading state | TableSkeleton. |
| Empty state | No Sites Connected EmptyState with FlowIcon and add-site CTA. |
| Error state | ErrorState with Retry and support link. |
| Success state | Site added, updated, or removed confirmation. |

### 26. Publisher Site Detail

| Requirement | Definition |
|---|---|
| Purpose | Show one site's traffic, revenue, verification, ad units, and health. |
| Layout | DashboardShell with detail PageHeader, status summary, metric cards, charts, ad unit table, activity feed. |
| Components used | MetricCard, Badge, StatusHealth, ChartPanel, DataTable, ActivityFeed, Tabs, Button. |
| Responsive behavior | Desktop detail grid. Mobile stacks status, metrics, charts, and table summaries. |
| Loading state | DetailPageSkeleton. |
| Empty state | EmptyState for no ad units or no traffic yet, with create-ad-unit CTA. |
| Error state | ErrorState for unavailable site or failed metrics. |
| Success state | Verification, settings update, or ad unit creation confirms. |

### 27. Publisher Ad Units List

| Requirement | Definition |
|---|---|
| Purpose | Manage ad units, tags, formats, status, and revenue performance. |
| Layout | DashboardShell with PageHeader, FilterToolbar, ad units table, create action. |
| Components used | DataTable, Badge, Button, Modal or Drawer, EmptyState, ErrorState. |
| Responsive behavior | Desktop table with sortable performance columns. Mobile row summaries with status and revenue visible. |
| Loading state | TableSkeleton. |
| Empty state | No Ad Units EmptyState with create CTA. |
| Error state | ErrorState with Retry. |
| Success state | Ad unit created, paused, updated, or archived confirmation. |

### 28. Publisher Ad Unit Detail

| Requirement | Definition |
|---|---|
| Purpose | Show ad unit performance, tag installation, settings, and recent activity. |
| Layout | DashboardShell with PageHeader, metric cards, chart, code panel, settings card, activity feed. |
| Components used | MetricCard, ChartPanel, CodePanel, Card, Button, Tabs, ActivityFeed. |
| Responsive behavior | Desktop chart plus side settings. Mobile code panel scrolls horizontally and actions become sticky. |
| Loading state | DetailPageSkeleton and ChartSkeleton. |
| Empty state | EmptyState if no traffic has been processed yet. |
| Error state | ErrorState for failed ad unit data or tag generation. |
| Success state | Tag copied, settings saved, or status changed confirmation. |

### 29. Publisher Revenue

| Requirement | Definition |
|---|---|
| Purpose | Show revenue routed, eCPM, fill rate, trends, and breakdowns. |
| Layout | DashboardShell with PageHeader, FilterToolbar, metric cards, revenue chart, breakdown table. |
| Components used | MetricCard, ChartPanel, DataTable, DateRangePicker, StatusFilter, ExportButton. |
| Responsive behavior | Desktop chart and table. Mobile metrics stack, chart uses fixed height, filters in drawer. |
| Loading state | CardSkeleton, ChartSkeleton, TableSkeleton. |
| Empty state | EmptyState if no revenue exists for selected range, with clear filters secondary action. |
| Error state | ErrorState with Retry. |
| Success state | Export generation uses progress/loading and completion toast. |

### 30. Publisher Payments

| Requirement | Definition |
|---|---|
| Purpose | Show payout balance, payment methods, payout history, and invoice/tax status. |
| Layout | DashboardShell with balance cards, payment method card, payout table, tax/compliance panel. |
| Components used | MetricCard, Card, DataTable, Badge, Button, Modal, ErrorState. |
| Responsive behavior | Desktop summary grid and table. Mobile cards stack; payout rows become summaries. |
| Loading state | CardSkeleton and TableSkeleton. |
| Empty state | EmptyState if no payout method exists, with add-method CTA. |
| Error state | ErrorState for failed payment provider or payout history. |
| Success state | Payment method added or payout settings saved confirmation. |

### 31. Publisher Reports

| Requirement | Definition |
|---|---|
| Purpose | Build, save, and export publisher performance reports. |
| Layout | DashboardShell with report builder toolbar, chart/table preview, saved reports panel. |
| Components used | FilterToolbar, Select, DateRangePicker, ChartPanel, DataTable, Button, EmptyState. |
| Responsive behavior | Desktop builder and preview. Mobile filters in drawer; preview stacks chart then table. |
| Loading state | Report generation skeleton; report generation may use progress indicator exception. |
| Empty state | EmptyState if no saved reports or no report results. |
| Error state | ErrorState for failed report generation. |
| Success state | Report saved, exported, or scheduled confirmation. |

### 32. Publisher Support

| Requirement | Definition |
|---|---|
| Purpose | Give publishers access to help, tickets, and support resources. |
| Layout | DashboardShell with help search, ticket list, create ticket panel, resource cards. |
| Components used | Input, DataTable, Card, Button, Modal or Drawer, Badge, EmptyState. |
| Responsive behavior | Desktop ticket table and side resources. Mobile ticket rows become cards and create form opens in drawer. |
| Loading state | TableSkeleton and CardSkeleton. |
| Empty state | EmptyState for no tickets with create-ticket CTA. |
| Error state | ErrorState for failed ticket load or submit. |
| Success state | Ticket created or updated confirmation. |

### 33. Publisher Settings

| Requirement | Definition |
|---|---|
| Purpose | Manage publisher organization, preferences, integrations, and account settings. |
| Layout | DashboardShell with settings sidebar or tabs, forms grouped by section. |
| Components used | Tabs, Card, Input, Select, Switch, Button, ErrorState. |
| Responsive behavior | Desktop settings navigation left. Mobile settings sections become select or stacked tabs. |
| Loading state | FormSkeleton. |
| Empty state | EmptyState for unavailable integrations or missing organization data. |
| Error state | Inline validation and form-level ErrorState. |
| Success state | Settings saved confirmation. |

---

## Advertiser Dashboard Pages

### 34. Advertiser Overview

| Requirement | Definition |
|---|---|
| Purpose | Show campaign performance, spend, conversions, reach, and demand health. |
| Layout | DashboardShell with PageHeader, metric grid, campaign performance chart, top creatives, recent activity. |
| Components used | MetricCard, ChartPanel, DataTable, ActivityFeed, FilterToolbar, Badge. |
| Responsive behavior | Desktop metrics and charts in grid. Mobile one-column with filters in drawer. |
| Loading state | PageSkeleton, CardSkeleton, ChartSkeleton, TableSkeleton. |
| Empty state | EmptyState if no campaigns exist, with create-campaign CTA. |
| Error state | Page-level or panel-level ErrorState. |
| Success state | Saved filters, campaign actions, or export completion confirmation. |

### 35. Campaigns List

| Requirement | Definition |
|---|---|
| Purpose | Manage campaigns, status, budget, spend, CTR, conversions, and health. |
| Layout | DashboardShell with PageHeader, FilterToolbar, campaigns table, create action. |
| Components used | DataTable, Badge, StatusHealth, Button, Dropdown, EmptyState. |
| Responsive behavior | Desktop table. Mobile row summaries with status, spend, and primary action visible. |
| Loading state | TableSkeleton. |
| Empty state | No Campaigns EmptyState with create-campaign CTA. |
| Error state | ErrorState with Retry. |
| Success state | Campaign created, paused, resumed, duplicated, or archived confirmation. |

### 36. Campaign Detail

| Requirement | Definition |
|---|---|
| Purpose | Show campaign performance, budget, targeting, creatives, conversion tracking, and activity. |
| Layout | DashboardShell with detail PageHeader, status controls, metric cards, chart, tabs for creatives/audience/settings/activity. |
| Components used | MetricCard, ChartPanel, Tabs, DataTable, Badge, Button, Modal, ActivityFeed. |
| Responsive behavior | Desktop tabbed detail layout. Mobile stacks summary before tabs; destructive/status actions move to overflow. |
| Loading state | DetailPageSkeleton. |
| Empty state | EmptyState for no creatives, no conversions, or no activity depending on tab. |
| Error state | ErrorState for failed campaign data or unavailable campaign. |
| Success state | Campaign saved, paused, resumed, budget changed, or creative attached confirmation. |

### 37. Campaign Create/Edit

| Requirement | Definition |
|---|---|
| Purpose | Create or modify campaign objective, audience, budget, schedule, creative, and review details. |
| Layout | DashboardShell wizard with stepper and persistent review summary. |
| Components used | StepIndicator, Input, Select, DateRangePicker, Textarea, Card, Button, CreativePreview, ErrorState. |
| Responsive behavior | Desktop form plus summary. Mobile one-column with sticky next/save action. |
| Loading state | FormSkeleton for edit mode; button loading during save. |
| Empty state | EmptyState if no creatives or audiences are available, with create action. |
| Error state | Inline validation and step-level ErrorState. |
| Success state | Campaign saved, created, or submitted for review confirmation. |

### 38. Creatives List

| Requirement | Definition |
|---|---|
| Purpose | Manage uploaded creatives, status, approval, format, and performance. |
| Layout | DashboardShell with PageHeader, FilterToolbar, creative grid/table toggle, upload action. |
| Components used | Card, DataTable, CreativePreview, Badge, Button, Drawer, EmptyState. |
| Responsive behavior | Desktop grid or table. Mobile creative cards with preview and actions. |
| Loading state | CardSkeleton or TableSkeleton. |
| Empty state | No Creatives EmptyState with upload CTA. |
| Error state | ErrorState with Retry. |
| Success state | Creative uploaded, updated, or submitted confirmation. |

### 39. Creative Detail

| Requirement | Definition |
|---|---|
| Purpose | Show creative preview, approval status, usage, performance, and metadata. |
| Layout | DashboardShell detail page with preview panel, status card, performance chart, campaign usage table. |
| Components used | CreativePreview, Card, Badge, ChartPanel, DataTable, Button, ActivityFeed. |
| Responsive behavior | Desktop preview plus details. Mobile preview first, details and usage below. |
| Loading state | DetailPageSkeleton. |
| Empty state | EmptyState if creative is not attached to campaigns. |
| Error state | ErrorState for failed creative load. |
| Success state | Creative updated, archived, or attached confirmation. |

### 40. Audiences List

| Requirement | Definition |
|---|---|
| Purpose | Manage advertiser audiences and targeting groups. |
| Layout | DashboardShell with PageHeader, FilterToolbar, audiences table, create action. |
| Components used | DataTable, Badge, Button, Modal or Drawer, EmptyState. |
| Responsive behavior | Desktop table. Mobile row summaries with size and status. |
| Loading state | TableSkeleton. |
| Empty state | No Audiences EmptyState with create CTA. |
| Error state | ErrorState with Retry. |
| Success state | Audience created, updated, or archived confirmation. |

### 41. Audience Detail

| Requirement | Definition |
|---|---|
| Purpose | Show audience size, rules, campaign usage, and performance. |
| Layout | DashboardShell detail page with status summary, rule cards, usage table, performance chart. |
| Components used | Card, MetricCard, ChartPanel, DataTable, Badge, Button. |
| Responsive behavior | Desktop rule cards and chart grid. Mobile stacked cards. |
| Loading state | DetailPageSkeleton. |
| Empty state | EmptyState if audience has no campaigns attached. |
| Error state | ErrorState for failed audience load. |
| Success state | Audience saved or attached confirmation. |

### 42. Advertiser Analytics

| Requirement | Definition |
|---|---|
| Purpose | Provide deeper campaign, spend, conversion, reach, and creative analysis. |
| Layout | DashboardShell with PageHeader, FilterToolbar, charts, breakdown tables, export action. |
| Components used | ChartPanel, MetricCard, DataTable, DateRangePicker, Select, ExportButton. |
| Responsive behavior | Desktop chart grid and tables. Mobile chart stack and filter drawer. |
| Loading state | ChartSkeleton and TableSkeleton. |
| Empty state | EmptyState for no analytics in selected range. |
| Error state | ErrorState with Retry. |
| Success state | Export completed confirmation. |

### 43. Advertiser Billing

| Requirement | Definition |
|---|---|
| Purpose | Manage payment method, balance, invoices, and billing alerts. |
| Layout | DashboardShell with billing summary cards, payment method card, invoice table. |
| Components used | MetricCard, Card, DataTable, Button, Badge, Modal, ErrorState. |
| Responsive behavior | Desktop summary grid and invoice table. Mobile cards stack; invoices become summaries. |
| Loading state | CardSkeleton and TableSkeleton. |
| Empty state | EmptyState if no payment method exists, with add-method CTA. |
| Error state | ErrorState for billing provider failure. |
| Success state | Payment method added, invoice paid, or billing settings saved confirmation. |

### 44. Conversion Tracking

| Requirement | Definition |
|---|---|
| Purpose | Configure pixels, events, and conversion tracking health. |
| Layout | DashboardShell with setup guide, event table, code panel, status checks. |
| Components used | Card, CodePanel, DataTable, Badge, StatusHealth, Button, EmptyState. |
| Responsive behavior | Desktop setup plus status side panel. Mobile stacks code panel and event summaries. |
| Loading state | TableSkeleton and status skeleton. |
| Empty state | EmptyState if no events are configured, with create-event CTA. |
| Error state | ErrorState for failed event or pixel load. |
| Success state | Event created, pixel copied, or verification completed confirmation. |

### 45. Advertiser Support

| Requirement | Definition |
|---|---|
| Purpose | Give advertisers access to help, tickets, and campaign support. |
| Layout | DashboardShell with help search, ticket list, create ticket action, resource cards. |
| Components used | Input, DataTable, Card, Button, Badge, Drawer, EmptyState. |
| Responsive behavior | Desktop table and side resources. Mobile ticket cards and drawer form. |
| Loading state | TableSkeleton and CardSkeleton. |
| Empty state | No Tickets EmptyState with create-ticket CTA. |
| Error state | ErrorState for failed ticket load or submit. |
| Success state | Ticket created or updated confirmation. |

### 46. Advertiser Settings

| Requirement | Definition |
|---|---|
| Purpose | Manage advertiser organization, preferences, integrations, and account settings. |
| Layout | DashboardShell with settings navigation and grouped forms. |
| Components used | Tabs, Card, Input, Select, Switch, Button, ErrorState. |
| Responsive behavior | Desktop side settings nav. Mobile section selector and stacked forms. |
| Loading state | FormSkeleton. |
| Empty state | EmptyState for unavailable integrations or missing data. |
| Error state | Inline validation and form-level ErrorState. |
| Success state | Settings saved confirmation. |

---

## Shared Account Pages

### 47. Profile Settings

| Requirement | Definition |
|---|---|
| Purpose | Let users manage personal profile, avatar/name, email, and preferences. |
| Layout | DashboardShell with settings form cards. |
| Components used | Card, Input, Button, Switch, ErrorState. |
| Responsive behavior | Desktop form cards in constrained column. Mobile full-width stacked cards. |
| Loading state | FormSkeleton. |
| Empty state | Not applicable. |
| Error state | Inline validation and form-level ErrorState. |
| Success state | Profile saved confirmation. |

### 48. Organization Settings

| Requirement | Definition |
|---|---|
| Purpose | Manage organization details, business profile, and exchange identity. |
| Layout | DashboardShell with organization forms and status panels. |
| Components used | Card, Input, Select, Textarea, Badge, Button. |
| Responsive behavior | Desktop grouped forms. Mobile stacked cards. |
| Loading state | FormSkeleton. |
| Empty state | EmptyState if organization profile has not been started. |
| Error state | Inline validation and form-level ErrorState. |
| Success state | Organization settings saved confirmation. |

### 49. Team and Permissions

| Requirement | Definition |
|---|---|
| Purpose | Manage team members, roles, invites, and permissions. |
| Layout | DashboardShell with team table, invite action, role management modal. |
| Components used | DataTable, Badge, Button, Modal, Select, EmptyState, ErrorState. |
| Responsive behavior | Desktop table. Mobile member summaries and role actions in drawer. |
| Loading state | TableSkeleton. |
| Empty state | EmptyState if no additional team members exist, with invite CTA. |
| Error state | ErrorState for failed team load or invite failure. |
| Success state | Invite sent, role changed, or member removed confirmation. |

### 50. Security Settings

| Requirement | Definition |
|---|---|
| Purpose | Manage password, 2FA, sessions, and security controls. |
| Layout | DashboardShell with security cards and active sessions table. |
| Components used | Card, Button, Switch, DataTable, Badge, Modal, ErrorState. |
| Responsive behavior | Desktop cards plus table. Mobile stacked cards and session summaries. |
| Loading state | CardSkeleton and TableSkeleton. |
| Empty state | EmptyState if no active sessions beyond current device. |
| Error state | ErrorState for failed security action. |
| Success state | Password changed, 2FA enabled, or session revoked confirmation. |

### 51. Notification Preferences

| Requirement | Definition |
|---|---|
| Purpose | Configure email, product, billing, campaign, and revenue notifications. |
| Layout | DashboardShell with grouped preference switches. |
| Components used | Card, Switch, Checkbox, Button, ErrorState. |
| Responsive behavior | Single-column settings layout with full-width controls on mobile. |
| Loading state | FormSkeleton. |
| Empty state | EmptyState if preferences are unavailable. |
| Error state | ErrorState for failed save/load. |
| Success state | Preferences saved confirmation. |

### 52. API Keys

| Requirement | Definition |
|---|---|
| Purpose | Manage API keys for integrations and reporting. |
| Layout | DashboardShell with key table, create key modal, security guidance card. |
| Components used | DataTable, Button, Modal, Input, Badge, EmptyState, ErrorState. |
| Responsive behavior | Desktop table. Mobile key summaries with actions menu. |
| Loading state | TableSkeleton. |
| Empty state | EmptyState if no API keys exist, with create CTA. |
| Error state | ErrorState for failed key operations. |
| Success state | Key created with one-time reveal and copy confirmation. |

### 53. Webhooks

| Requirement | Definition |
|---|---|
| Purpose | Manage webhook endpoints and delivery status. |
| Layout | DashboardShell with endpoint table, event type settings, delivery log. |
| Components used | DataTable, Card, Button, Modal, Badge, StatusHealth, EmptyState. |
| Responsive behavior | Desktop endpoint and delivery tables. Mobile endpoint summaries and drawer forms. |
| Loading state | TableSkeleton and CardSkeleton. |
| Empty state | EmptyState if no endpoints exist, with create CTA. |
| Error state | ErrorState for failed webhook load or test. |
| Success state | Endpoint created, tested, or disabled confirmation. |

### 54. Audit Log

| Requirement | Definition |
|---|---|
| Purpose | Show security and operational changes across the organization. |
| Layout | DashboardShell with FilterToolbar and audit table. |
| Components used | FilterToolbar, DataTable, Badge, DateRangePicker, EmptyState, ErrorState. |
| Responsive behavior | Desktop table. Mobile log summaries with timestamp, actor, and action visible. |
| Loading state | TableSkeleton. |
| Empty state | EmptyState if no audit events exist or filters return no results. |
| Error state | ErrorState with Retry. |
| Success state | Export completion confirmation. |

### 55. Help Center

| Requirement | Definition |
|---|---|
| Purpose | Provide searchable help and operational guidance inside the app. |
| Layout | DashboardShell with search, category cards, article list. |
| Components used | Input, Card, Badge, EmptyState, ErrorState. |
| Responsive behavior | Desktop category grid. Mobile one-column cards. |
| Loading state | CardSkeleton list. |
| Empty state | EmptyState for no search results with clear search action. |
| Error state | ErrorState for failed help content. |
| Success state | Article feedback submitted confirmation. |

---

## Admin/Internal Pages

Admin pages use the same DashboardShell. They must feel operational and financial, not like a generic CMS.

### 56. Admin Overview

| Requirement | Definition |
|---|---|
| Purpose | Monitor exchange-wide revenue, traffic, demand, supply, and system health. |
| Layout | DashboardShell with metric grid, flow health chart, activity feed, review queues. |
| Components used | MetricCard, ChartPanel, DataTable, ActivityFeed, StatusHealth, FilterToolbar. |
| Responsive behavior | Desktop multi-panel mission-control layout. Mobile one-column summary. |
| Loading state | PageSkeleton, CardSkeleton, ChartSkeleton. |
| Empty state | EmptyState if no operational data is available. |
| Error state | ErrorState with Retry and support escalation. |
| Success state | Admin actions confirm via toast and activity update. |

### 57. Publisher Review

| Requirement | Definition |
|---|---|
| Purpose | Review publisher applications, site quality, and compliance state. |
| Layout | DashboardShell with FilterToolbar and review queue table. |
| Components used | DataTable, Badge, StatusHealth, Button, Modal, EmptyState. |
| Responsive behavior | Desktop table. Mobile review cards with approve/reject in overflow. |
| Loading state | TableSkeleton. |
| Empty state | EmptyState when review queue is clear. |
| Error state | ErrorState with Retry. |
| Success state | Approval, rejection, or request-info action confirmation. |

### 58. Advertiser Review

| Requirement | Definition |
|---|---|
| Purpose | Review advertiser accounts, billing readiness, and policy status. |
| Layout | DashboardShell with review queue table and detail drawer. |
| Components used | DataTable, Drawer, Badge, Button, EmptyState, ErrorState. |
| Responsive behavior | Desktop table plus drawer. Mobile review cards and full-screen drawer. |
| Loading state | TableSkeleton. |
| Empty state | EmptyState when queue is clear. |
| Error state | ErrorState with Retry. |
| Success state | Review decision confirmation. |

### 59. Campaign Moderation

| Requirement | Definition |
|---|---|
| Purpose | Review campaigns for quality, policy, budget, and targeting issues. |
| Layout | DashboardShell with moderation queue, detail drawer, action controls. |
| Components used | DataTable, Drawer, Badge, CreativePreview, Button, ErrorState. |
| Responsive behavior | Desktop table and side detail. Mobile cards with drawer detail. |
| Loading state | TableSkeleton. |
| Empty state | EmptyState when moderation queue is clear. |
| Error state | ErrorState with Retry. |
| Success state | Campaign approved, rejected, or escalated confirmation. |

### 60. Creative Moderation

| Requirement | Definition |
|---|---|
| Purpose | Review creative assets and policy compliance. |
| Layout | DashboardShell with creative grid/table and preview drawer. |
| Components used | CreativePreview, DataTable, Card, Drawer, Badge, Button, EmptyState. |
| Responsive behavior | Desktop grid/table toggle. Mobile creative cards. |
| Loading state | CardSkeleton or TableSkeleton. |
| Empty state | EmptyState when queue is clear. |
| Error state | ErrorState with Retry. |
| Success state | Creative approved, rejected, or escalated confirmation. |

### 61. Traffic Quality

| Requirement | Definition |
|---|---|
| Purpose | Monitor suspicious traffic, blocked flows, delayed requests, and quality score. |
| Layout | DashboardShell with quality metrics, heatmap/list, incident table. |
| Components used | MetricCard, ChartPanel, DataTable, StatusHealth, Badge, FilterToolbar. |
| Responsive behavior | Desktop chart and incident table. Mobile metrics and incident summaries. |
| Loading state | CardSkeleton, ChartSkeleton, TableSkeleton. |
| Empty state | Healthy/Flowing EmptyState if no quality issues exist. |
| Error state | ErrorState with Retry. |
| Success state | Issue resolved, blocked, or escalated confirmation. |

### 62. Revenue Reconciliation

| Requirement | Definition |
|---|---|
| Purpose | Reconcile revenue, spend, payouts, invoices, and discrepancies. |
| Layout | DashboardShell with summary metrics, reconciliation table, export action. |
| Components used | MetricCard, DataTable, Badge, Button, DateRangePicker, ErrorState. |
| Responsive behavior | Desktop finance table. Mobile preserves tabular comparison with horizontal scroll if needed. |
| Loading state | TableSkeleton and CardSkeleton. |
| Empty state | EmptyState if no reconciliation records match filters. |
| Error state | ErrorState with Retry. |
| Success state | Reconciliation export or status update confirmation. |

### 63. Support Queue

| Requirement | Definition |
|---|---|
| Purpose | Manage support tickets from publishers and advertisers. |
| Layout | DashboardShell with queue table, status filters, ticket detail drawer. |
| Components used | DataTable, Drawer, Badge, Button, Input, EmptyState. |
| Responsive behavior | Desktop queue plus detail drawer. Mobile ticket cards and full-screen drawer. |
| Loading state | TableSkeleton. |
| Empty state | EmptyState when support queue is clear. |
| Error state | ErrorState with Retry. |
| Success state | Ticket assigned, replied, or closed confirmation. |

### 64. System Health

| Requirement | Definition |
|---|---|
| Purpose | Monitor platform services, queues, processing, and incidents. |
| Layout | DashboardShell with health cards, event flow chart, incident table. |
| Components used | StatusHealth, MetricCard, ChartPanel, DataTable, Badge, EmptyState. |
| Responsive behavior | Desktop health grid. Mobile stacked health cards and incident summaries. |
| Loading state | CardSkeleton and TableSkeleton. |
| Empty state | Healthy/Flowing EmptyState when no incidents exist. |
| Error state | ErrorState for failed health data. |
| Success state | Incident acknowledged or resolved confirmation. |

---

## System Pages

### 65. Not Found

| Requirement | Definition |
|---|---|
| Purpose | Explain that the route does not exist and return users to a safe path. |
| Layout | Minimal layout or current shell depending on auth state, with Flow Grid visual. |
| Components used | FlowGrid, EmptyState, Button. |
| Responsive behavior | Centered single-column at all sizes. |
| Loading state | Not applicable. |
| Empty state | Primary state: missing page explanation. |
| Error state | Not applicable. |
| Success state | CTA routes home or dashboard. |

### 66. Server Error

| Requirement | Definition |
|---|---|
| Purpose | Explain unrecoverable server failure and offer retry/support. |
| Layout | Minimal layout with ErrorState and Flow Grid accent. |
| Components used | ErrorState, Button, FlowGrid. |
| Responsive behavior | Centered single-column at all sizes. |
| Loading state | Retry button loading state. |
| Empty state | Not applicable. |
| Error state | Primary state: server error. |
| Success state | Retry recovers and routes user back. |

### 67. Unauthorized

| Requirement | Definition |
|---|---|
| Purpose | Tell unauthenticated users they need to log in. |
| Layout | Minimal or AuthLayout status card. |
| Components used | Card, Button, FlowGrid. |
| Responsive behavior | Centered single-column. |
| Loading state | Not applicable. |
| Empty state | Not applicable. |
| Error state | Primary state: unauthorized access. |
| Success state | Login CTA routes to auth flow. |

### 68. Forbidden

| Requirement | Definition |
|---|---|
| Purpose | Explain that the user lacks permission for the requested page. |
| Layout | DashboardShell if authenticated, with ErrorState in content area. |
| Components used | ErrorState, Button. |
| Responsive behavior | Same as shell; content state remains centered. |
| Loading state | Not applicable. |
| Empty state | Not applicable. |
| Error state | Primary state: permission denied. |
| Success state | CTA routes to allowed dashboard or support. |

### 69. Maintenance

| Requirement | Definition |
|---|---|
| Purpose | Communicate planned or active maintenance. |
| Layout | Minimal status page with Flow Grid visual and status details. |
| Components used | FlowGrid, Card, Badge, Button. |
| Responsive behavior | Single-column with compact status details on mobile. |
| Loading state | Not applicable. |
| Empty state | Not applicable. |
| Error state | Primary state: maintenance unavailable. |
| Success state | Status link or refresh action routes when service returns. |

### 70. Offline / Network Error

| Requirement | Definition |
|---|---|
| Purpose | Tell users the app cannot reach the network and preserve trust. |
| Layout | Current shell if possible, with inline ErrorState. |
| Components used | ErrorState, Button, FlowIcon. |
| Responsive behavior | Centered content on all viewports. |
| Loading state | Retry button loading state. |
| Empty state | Not applicable. |
| Error state | Primary state: network unavailable. |
| Success state | Retry reconnects and refreshes current page. |

### 71. Rate Limited

| Requirement | Definition |
|---|---|
| Purpose | Explain request throttling and when the user can retry. |
| Layout | Current shell with status card. |
| Components used | Card, ErrorState, Button, Badge. |
| Responsive behavior | Centered card, full-width on mobile. |
| Loading state | Retry countdown or disabled retry button. |
| Empty state | Not applicable. |
| Error state | Primary state: rate limit reached. |
| Success state | Retry succeeds after cooldown. |

---

## Required Cross-Page States

### Loading States

Use skeletons by default:

- PageSkeleton.
- CardSkeleton.
- TableSkeleton.
- ChartSkeleton.
- FlowSkeleton.

Do not use spinners except for:

- File upload.
- Payment processing.
- Report generation.

### Empty States

Every empty state must include:

- FlowIcon or Flow Grid illustration.
- Title.
- Description.
- Primary action.
- Secondary link when useful.

Never show blank tables or fake analytics data.

### Error States

Every error state must include:

- Error icon.
- Clear message.
- Retry action when recoverable.
- Support link when relevant.

Validation errors appear inline, not as toasts.

### Success States

Use success states for completed user actions:

- Inline confirmation for form flows.
- Sonner toast for non-blocking actions.
- Updated table/card state where possible.

Toast duration is `4000ms`, top-right, radius `12px`.

---

## Page Readiness Checklist

Before any page is production ready, confirm:

- Uses only design-system components.
- Uses only token colors, spacing, radius, typography, shadows, and motion.
- Supports dark mode and light mode.
- Uses Tabler icons only.
- Uses Recharts only for charts.
- Uses Radix Dialog for modals.
- Uses Vaul for drawers.
- Uses CMDK for command palette.
- Uses Sonner for toasts.
- Has desktop, tablet, and mobile behavior.
- Has loading state.
- Has empty state.
- Has error state.
- Has success state where actions exist.
- Has keyboard navigation.
- Has visible focus states.
- Has accessible labels.
- Respects reduced motion.
- Avoids fake analytics data.
- Avoids decorative visuals without purpose.

---

## Final Implementation Principle

Every page must feel like part of one connected exchange: traffic enters, demand responds, value is routed, and the user understands what happened, why it matters, and what action to take next.
