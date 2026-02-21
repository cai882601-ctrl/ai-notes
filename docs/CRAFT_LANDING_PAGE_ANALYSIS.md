# Craft.do Landing Page Deep Analysis & Optimization Plan

> **Analysis Date:** 2026-01-30
> **Analyst:** Claude Code
> **Purpose:** 1:1 Layout Replication Reference

---

## 1. Executive Summary

After comprehensive browser-based analysis of [craft.do](https://www.craft.do/), I've identified **significant design differences** between Craft's landing page and our current AI Notes implementation. The key gaps are:

1. **Typography System**: Craft uses elegant serif fonts for headings (editorial style), we use only sans-serif
2. **Background Treatment**: Craft uses paper texture + section-specific colors, we use gradient orbs
3. **User Showcase**: Craft uses real photos with colorful backgrounds, we use icon-based cards
4. **Product Mockups**: Craft shows detailed app UI mockups, we show simplified mock editors
5. **Layout Structure**: Craft has distinct colored sections, we have uniform background transitions

---

## 2. Detailed Section-by-Section Analysis

### 2.1 Hero Section

#### Craft.do Design:
| Element | Craft Implementation |
|---------|---------------------|
| **Background** | Warm beige/cream (#FDF6E3-ish) with paper texture overlay |
| **Typography** | Large serif italic heading: "Your space for notes, tasks, and big ideas" |
| **Font Style** | Elegant serif (like Georgia/Playfair Display), italic emphasis |
| **CTA** | Single black pill button "Try Craft Free" |
| **Feature Icons** | 5 line-style icons (Docs, Tasks, Calendar, Whiteboards, Daily Notes) with labels below |
| **Product Mockup** | App window showing colorful note cards (red, blue, yellow, green) |
| **Decorations** | White cloud shapes, paper texture, blue notepad illustration |

#### Our Current Implementation:
| Element | Our Implementation |
|---------|-------------------|
| **Background** | Gradient from amber-50 with noise texture SVG |
| **Typography** | Bold sans-serif with gradient text highlight |
| **Font Style** | System sans-serif, no italics |
| **CTA** | Primary colored button with arrow |
| **Feature Pills** | Colored badge pills (bg-blue-100, bg-purple-100, etc.) |
| **Product Mockup** | None in hero |
| **Decorations** | SVG cloud shapes, gradient orbs |

#### Gap Analysis:
- [ ] Need serif font for hero heading (italic style)
- [ ] Need paper texture image (not SVG noise)
- [ ] Need line-style feature icons instead of colored pills
- [ ] Need product mockup window with colorful cards
- [ ] Need warmer cream background color

---

### 2.2 "How People Use Craft" - User Showcase Section

#### Craft.do Design:
| Element | Craft Implementation |
|---------|---------------------|
| **Layout** | Horizontal scrolling cards |
| **Card Style** | Real user photos on colorful backgrounds (pink, green, orange, purple, blue) |
| **Photo Treatment** | Circular crop, positioned at card top |
| **Background** | Each card has unique colorful background image |
| **Typography** | Name in UPPERCASE, role below, italic serif description |
| **Content** | "Notes, tasks, travel plans, blog drafts" - comma-separated use cases |

#### Our Current Implementation:
| Element | Our Implementation |
|---------|-------------------|
| **Layout** | Two-row auto-scrolling carousel |
| **Card Style** | Icon in colored square, no photos |
| **Photo Treatment** | No photos, only Lucide icons |
| **Background** | White/transparent with border |
| **Typography** | Bold sans-serif title, regular description |
| **Content** | Full sentence descriptions |

#### Gap Analysis:
- [ ] Need real user photos (or high-quality avatars)
- [ ] Need colorful background images per card
- [ ] Need uppercase name styling
- [ ] Need italic serif for descriptions
- [ ] Need comma-separated brief use cases (not full sentences)

---

### 2.3 WRITE Feature Section

#### Craft.do Design:
| Element | Craft Implementation |
|---------|---------------------|
| **Background** | Soft blue/lavender (#E0E7FF-ish) with paper texture |
| **Section Label** | "WRITE" in small caps, sans-serif |
| **Heading** | "From first thought to final form" - serif italic |
| **Description** | Regular sans-serif paragraph |
| **Feature Icons** | 4 line icons (Templates, Whiteboards, Write with AI, Publish & Share) |
| **Product Mockup** | Multiple layered windows showing todo list, bread recipe, note content |
| **User Quote** | Italic serif with quotation marks, user avatar below |
| **Layout** | Two-column: content left, mockup right |

#### Our Current Implementation:
| Element | Our Implementation |
|---------|-------------------|
| **Background** | Transparent with blur orbs |
| **Section Label** | Pill badge with icon |
| **Heading** | Bold sans-serif with colored span |
| **Description** | Regular paragraph |
| **Feature Icons** | List with icon + title + description |
| **Product Mockup** | Single mock editor window |
| **User Quote** | None |
| **Layout** | Two-column similar structure |

#### Gap Analysis:
- [ ] Need blue/lavender solid background color
- [ ] Need serif italic heading
- [ ] Need simpler icon-only feature list (icon + label only)
- [ ] Need multiple layered product mockups
- [ ] Need user testimonial quote with avatar

---

### 2.4 IMAGINE Section (API/Integrations)

#### Craft.do Design:
| Element | Craft Implementation |
|---------|---------------------|
| **Background** | Soft mint/sage green (#D1FAE5-ish) with paper texture |
| **Section Label** | "IMAGINE" in small caps |
| **Heading** | "Imagine the possibilities when everything's connected to Craft" - serif italic |
| **Layout** | Two columns: MCP Connections + API Integrations |
| **Icons** | Grid of app icons (Claude, ChatGPT, Cursor, Raycast, etc.) |
| **Links** | "Start Building" section with project links |
| **Community** | "200+ builders" badge with color circles |

#### Our Current Implementation:
We don't have an equivalent section.

#### Gap Analysis:
- [ ] Need to add Integrations/API section
- [ ] Need mint green background
- [ ] Need app icon grid layout
- [ ] Need "Start Building" links section

---

### 2.5 Awards Section

#### Craft.do Design:
| Element | Craft Implementation |
|---------|---------------------|
| **Layout** | 4 isometric 3D award badges in a row |
| **Style** | Detailed 3D renders of award trophies |
| **Awards** | App Store Award, Apple Design Awards, Webby, German Design Award |
| **Typography** | Award name + subtitle below each |

#### Our Current Implementation:
We don't have an awards section.

#### Gap Analysis:
- [ ] Consider adding social proof/awards section
- [ ] Need 3D-style award badge images

---

### 2.6 PLAN Feature Section

#### Craft.do Design:
| Element | Craft Implementation |
|---------|---------------------|
| **Background** | Warm yellow (#FEF3C7-ish) with paper texture |
| **Section Label** | "PLAN" in small caps |
| **Heading** | "Planning that doesn't feel like work" - serif italic |
| **Layout** | Four equal cards: Tasks, Reminders, Journal, Calendar |
| **Card Style** | White rounded cards with mini app UI previews |
| **Mockup Content** | Checkboxes, times, dates, note snippets |

#### Our Current Implementation:
| Element | Our Implementation |
|---------|-------------------|
| **Background** | Muted/transparent |
| **Section Label** | Pill badge |
| **Heading** | Sans-serif bold |
| **Layout** | Four cards with icons |
| **Card Style** | Icon + title + description cards |
| **Mockup Content** | None |

#### Gap Analysis:
- [ ] Need yellow background color
- [ ] Need serif italic heading
- [ ] Need mini app UI mockups in each card
- [ ] Need cleaner card layout (just title + mockup)

---

### 2.7 ORGANIZE Section

#### Craft.do Design:
| Element | Craft Implementation |
|---------|---------------------|
| **Background** | Light neutral with paper texture |
| **Heading** | "Structure That Adapts to Your Thinking" - serif |
| **Layout** | Three cards: Spaces, Folders & Tags, Collections |
| **Card Style** | Colored mountain gradient backgrounds (purple, blue, green) |
| **Mockup** | Mini sidebar/folder UI within each card |
| **User Quote** | Below cards, italic serif with avatar |

#### Our Current Implementation:
| Element | Our Implementation |
|---------|-------------------|
| **Background** | Transparent |
| **Heading** | Sans-serif |
| **Layout** | Three comparison columns |
| **Card Style** | Simple cards with descriptions |
| **Mockup** | None |
| **User Quote** | None |

#### Gap Analysis:
- [ ] Need mountain gradient background images
- [ ] Need mini UI mockups in cards
- [ ] Need user testimonial quote

---

### 2.8 CUSTOMIZATION Section

#### Craft.do Design:
| Element | Craft Implementation |
|---------|---------------------|
| **Heading** | "Make it unmistakably yours" - serif |
| **Layout** | Horizontal carousel of theme preview images |
| **Themes** | Time Period, Antiquities, Childhood, Crimson Coil, Writer |
| **Style** | Full theme preview screenshots as cards |
| **User Quote** | Testimonial below carousel |

#### Our Current Implementation:
| Element | Our Implementation |
|---------|-------------------|
| **Heading** | "Make it yours" with gradient text |
| **Layout** | Horizontal scroll of mini theme previews |
| **Themes** | Color swatches with mini UI preview |
| **Style** | Small color-based theme cards |
| **User Quote** | None |

#### Gap Analysis:
- [ ] Need larger, detailed theme preview images
- [ ] Need full screenshot-style theme cards
- [ ] Need testimonial quote

---

### 2.9 Community Section

#### Craft.do Design:
| Element | Craft Implementation |
|---------|---------------------|
| **Heading** | "Stay in the loop" |
| **Layout** | 2x2 grid of social platform cards |
| **Cards** | Reddit (orange), Slack, Twitter/X, YouTube |
| **Style** | Colored cards with platform icons and descriptions |
| **Cloud** | Decorative white cloud image |

#### Our Current Implementation:
We don't have this section (only footer social links).

#### Gap Analysis:
- [ ] Need dedicated community section
- [ ] Need colorful platform cards
- [ ] Need decorative clouds

---

### 2.10 Pricing Section

#### Craft.do Design:
| Element | Craft Implementation |
|---------|---------------------|
| **Heading** | "Your pace, your plan" - serif |
| **Layout** | Two side-by-side cards: Free (white), Plus (black) |
| **Free Card** | White background, paper texture overlay |
| **Plus Card** | Black background, white text, strikethrough original price |
| **CTA** | Black button on white card, white outline on black card |
| **Additional** | "Learn more about group discounts" link below |

#### Our Current Implementation:
| Element | Our Implementation |
|---------|-------------------|
| **Heading** | "Simple, transparent pricing" - sans-serif |
| **Layout** | Stacked vertical cards |
| **Free Card** | Light background with border |
| **Pro Card** | Primary color highlight, badge |
| **CTA** | Primary colored button |
| **Additional** | Feature lists in each card |

#### Gap Analysis:
- [ ] Need side-by-side horizontal layout
- [ ] Need black card for premium tier
- [ ] Need paper texture on free card
- [ ] Need strikethrough pricing for discount
- [ ] Remove detailed feature lists (simpler copy)

---

### 2.11 Final CTA Section

#### Craft.do Design:
| Element | Craft Implementation |
|---------|---------------------|
| **Background** | Soft green with decorative arrow |
| **Heading** | "Let's get started" - large serif |
| **Subheading** | "Start for free. No credit card required." |
| **CTA** | "Download on the App Store" + "Continue on web" buttons |
| **Style** | App Store badge style, green accent |

#### Our Current Implementation:
| Element | Our Implementation |
|---------|-------------------|
| **Background** | Gradient with blur orbs |
| **Heading** | Sans-serif with icon |
| **Subheading** | Longer marketing copy |
| **CTA** | "Try AI Notes Free" + "View on GitHub" |
| **Style** | Primary button + outline button |

#### Gap Analysis:
- [ ] Need green background color
- [ ] Need decorative arrow image
- [ ] Need App Store badge style buttons
- [ ] Simpler, shorter copy

---

### 2.12 Footer

#### Craft.do Design:
| Element | Craft Implementation |
|---------|---------------------|
| **Background** | Dark/black (#111827) |
| **Layout** | 5 columns: Product, Community, Support, Company, Download |
| **Typography** | Column headers in uppercase, links in regular weight |
| **Social** | Instagram, YouTube, X, LinkedIn icons |
| **Language** | Language selector dropdown |
| **Copyright** | Bottom with year |

#### Our Current Implementation:
| Element | Our Implementation |
|---------|-------------------|
| **Background** | Light gradient from background |
| **Layout** | 6 columns including logo |
| **Typography** | Bold headers, regular links |
| **Social** | Twitter, GitHub, Discord |
| **Language** | None |
| **Copyright** | Bottom with year |

#### Gap Analysis:
- [ ] Need dark/black footer background
- [ ] Need uppercase column headers
- [ ] Need language selector
- [ ] Update social links

---

## 3. Typography System Comparison

### Craft.do Typography:

| Element | Font | Weight | Style |
|---------|------|--------|-------|
| Hero Heading | Serif (likely custom) | Regular | Italic |
| Section Headings | Serif | Regular | Italic |
| Section Labels | Sans-serif | Medium | Uppercase |
| Body Text | Sans-serif | Regular | Normal |
| User Quotes | Serif | Regular | Italic |
| Feature Labels | Sans-serif | Medium | Normal |
| Navigation | Sans-serif | Medium | Normal |
| Buttons | Sans-serif | Semibold | Normal |

### Our Typography:

| Element | Font | Weight | Style |
|---------|------|--------|-------|
| Hero Heading | Sans-serif | Bold | Normal |
| Section Headings | Sans-serif | Bold | Normal |
| Section Labels | Sans-serif | Medium | Normal |
| Body Text | Sans-serif | Regular | Normal |
| User Quotes | None | - | - |
| Feature Labels | Sans-serif | Semibold | Normal |
| Navigation | Sans-serif | Medium | Normal |
| Buttons | Sans-serif | Semibold | Normal |

### Gap:
- **Add serif font** for headings (Google Fonts: Playfair Display, Lora, or Source Serif Pro)
- **Add italic styling** for main headings and quotes
- **Add quotation marks** and testimonial styling

---

## 4. Color System Comparison

### Craft.do Section Colors:

| Section | Background Color | Approximate Hex |
|---------|-----------------|-----------------|
| Hero | Warm cream/beige | #FDF6E3 |
| WRITE | Soft lavender/blue | #E0E7FF |
| IMAGINE | Soft mint green | #D1FAE5 |
| PLAN | Soft yellow | #FEF3C7 |
| ORGANIZE | Light neutral | #F9FAFB |
| Pricing | White + Black | #FFFFFF / #111827 |
| CTA | Soft green | #D1FAE5 |
| Footer | Dark black | #111827 |

### Our Current Colors:
- Mostly transparent backgrounds with gradient blur orbs
- Primary color accent (green)
- Muted foreground text

### Gap:
- **Add section-specific background colors**
- **Each major section should have its own color identity**
- **Use solid colors, not gradients**

---

## 5. Optimization Upgrade Plan

### Phase 1: Typography Foundation
1. Add serif font (Playfair Display or Lora) to `globals.css`
2. Create typography utility classes for headings
3. Update all section headings to use serif italic style

### Phase 2: Background Colors
1. Define section-specific background colors in Tailwind config
2. Add paper texture image asset
3. Apply distinct backgrounds to each section

### Phase 3: Hero Section Overhaul
1. Replace feature pills with line-style icons
2. Add product mockup window component
3. Implement paper texture overlay
4. Adjust heading to serif italic

### Phase 4: User Showcase Redesign
1. Source or create user avatar images with colorful backgrounds
2. Update card layout to match Craft style
3. Use uppercase names, italic descriptions
4. Simplify content to comma-separated items

### Phase 5: Feature Sections Update
1. WRITE: Blue background, layered mockups, testimonial
2. PLAN: Yellow background, mini UI mockups in cards
3. ORGANIZE: Mountain gradients, folder UI mockups

### Phase 6: New Sections
1. Add IMAGINE/Integrations section (mint green)
2. Add Community section with social cards
3. Consider Awards/Social Proof section

### Phase 7: Pricing & CTA
1. Horizontal pricing cards layout
2. Black card for premium tier
3. Green CTA section with arrow decoration

### Phase 8: Footer
1. Dark background
2. Uppercase headers
3. Language selector

---

## 6. Asset Requirements

### Images Needed:
1. Paper texture PNG (tileable)
2. User avatar photos with colorful backgrounds (8-10)
3. Mountain gradient backgrounds (3 colors)
4. Product mockup screenshots
5. Cloud decoration images
6. Arrow decoration SVG
7. App icon images for integrations
8. Theme preview screenshots

### Fonts Needed:
1. Serif font for headings (Playfair Display recommended)
2. Ensure Inter or system sans-serif for body

---

## 7. Priority Ranking

| Priority | Item | Impact |
|----------|------|--------|
| 🔴 High | Serif typography system | Foundation for entire design |
| 🔴 High | Section background colors | Visual identity |
| 🔴 High | Paper texture overlay | Craft signature look |
| 🟠 Medium | User showcase with photos | Social proof |
| 🟠 Medium | Product mockups | Feature demonstration |
| 🟠 Medium | Testimonial quotes | Trust building |
| 🟡 Low | Integrations section | Feature expansion |
| 🟡 Low | Awards section | Optional social proof |
| 🟡 Low | Dark footer | Visual polish |

---

## 8. Conclusion

Craft.do's landing page achieves a **warm, editorial, paper-like aesthetic** that feels premium and approachable. The key differentiators are:

1. **Serif typography** creates elegance
2. **Paper texture** creates tactile warmth
3. **Section-specific colors** create visual rhythm
4. **Real user photos** create authenticity
5. **Product mockups** demonstrate value

Our current implementation uses modern tech startup conventions (gradients, badges, icons) but lacks the **warmth and editorial quality** that makes Craft distinctive.

To achieve 1:1 parity, we need to fundamentally shift from a "tech product" aesthetic to an "editorial/paper" aesthetic while maintaining our AI Notes brand identity.
