# Specification

## Summary
**Goal:** Add earnings tracking with full CRUD functionality, update the rewards system to factor in net savings, revamp the Rewards page with highly dopaminergic animations and visuals, and apply vibrant colorful enhancements across the entire app.

**Planned changes:**
- Add backend data model and CRUD endpoints for earnings entries (amount, category, date, optional note) per user principal
- Add a `getMonthlyEarningsSummary` endpoint returning totals grouped by category
- Update rewards/points calculation to incorporate net savings (earnings minus expenses) alongside budget adherence
- Add badges unlockable via net savings milestones
- Add an Earnings section to the Dashboard with a "Total Earned This Month" card, net balance card, categorized earnings chart, recent earnings list, and an add/edit earnings form dialog
- Revamp the Rewards page with confetti/particle burst animations on badge unlocks, vibrant neon gradient badge cards with shimmer/glow hover effects, animated glowing progress bars, a celebratory modal/banner for milestones, count-up animation for points, and bounce/pop entrance animations for newly earned badges
- Apply vibrant accent colors (electric green, vivid gold, coral, cyan) with gradient card backgrounds, animated gradient borders, hover micro-interactions (scale, glow, color shift) on buttons/cards/nav items, and smooth page transition animations across Dashboard, Rewards, and Portfolio pages

**User-visible outcome:** Users can log and manage earnings entries, see a net balance on the dashboard, and experience a visually stimulating rewards system with animations, vivid colors, and celebratory effects throughout the app.
