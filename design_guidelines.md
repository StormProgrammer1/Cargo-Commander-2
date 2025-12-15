# Package Terminal Simulator - Design Guidelines

## Design Approach

**Selected Approach:** Reference-Based (Retro Terminal Aesthetic)

This application draws inspiration from classic terminal interfaces and retro logistics simulation games. Primary references:
- Classic CRT terminal interfaces (VT100, IBM terminals)
- Retro simulation games (Papers Please, The Founder)
- Modern terminal emulators with vintage styling (Windows Terminal, Hyper)

**Core Principle:** Authentic terminal experience meets engaging gamification, balancing nostalgic aesthetics with modern usability.

## Typography System

**Primary Font Family:** 
- IBM Plex Mono (Google Fonts) for all interface text
- Fallback: 'Courier New', monospace

**Type Scale:**
- Terminal Header: text-3xl font-bold tracking-tight
- Section Titles: text-xl font-semibold tracking-wide uppercase
- Body Text: text-base font-normal
- Small Text (metadata): text-sm
- Tiny Text (timestamps): text-xs
- ASCII Art/Banners: text-lg leading-tight

**Special Typography:**
- Use ASCII art for company logo and rank badges
- Bracket notation for system messages: `[SYSTEM]`, `[WARNING]`, `[SUCCESS]`
- Uppercase for commands and labels
- Monospaced tables for package lists and stats

## Layout System

**Spacing Primitives:** Tailwind units of 1, 2, 4, 6, and 8
- Tight spacing: p-1, gap-2 (terminal density)
- Standard spacing: p-4, gap-4 (sections)
- Section breaks: py-6, my-8 (logical divisions)

**Grid Structure:**
- Full-screen terminal layout (h-screen)
- Header bar: h-12 fixed top
- Main workspace: flex-1 overflow-auto
- Bottom status bar: h-10 fixed bottom
- Sidebar panels: w-64 to w-80 (when present)

**Terminal Window Layout:**
```
┌─ Header Bar (Company Name, Time, User Info) ─┐
├─ Command Input / Action Bar ─────────────────┤
│                                               │
│  Main Work Area (Split View)                 │
│  ┌─────────────┬───────────────────────────┐ │
│  │   Package   │   Details/Actions Panel   │ │
│  │    Queue    │                           │ │
│  │   (Left)    │   • Package Info          │ │
│  │             │   • Label Preview         │ │
│  │             │   • Material Selection    │ │
│  │             │   • Problem Resolution    │ │
│  └─────────────┴───────────────────────────┘ │
│                                               │
└─ Status Bar (Rank, Score, Streak, Queue) ────┘
```

## Component Library

### Terminal Chrome
**Terminal Window Container:**
- Outer border with subtle shadow
- Scanline overlay effect using repeating-linear-gradient
- Slight inner glow effect on borders
- Padding: p-2 on outer, p-4 on content areas

**Header Bar:**
- Fixed height h-12, flex items-center justify-between
- Left: ASCII company logo/name
- Center: Current shift time (HH:MM:SS) with blinking cursor
- Right: User badge and rank display
- Border bottom separator

**Status Bar:**
- Fixed height h-10, flex items-center
- Display: Current rank | Packages processed | Accuracy % | Current streak
- Divide sections with pipe `│` characters
- Real-time updating metrics

### Package Queue (Left Panel)
**Package List Items:**
- Bordered boxes with p-3 spacing
- Monospaced grid layout for package data
- Priority indicator (█ character bars)
- Tracking number in bold
- Destination and weight on separate lines
- Hover: subtle border glow
- Active: strong border emphasis

**Queue Header:**
- Shows total packages waiting
- Filter/sort options as text commands
- Real-time count updates

### Main Work Area (Right Panel)

**Package Details View:**
- Large tracking number display (text-2xl)
- Tabular data presentation:
  ```
  TRACKING : PKG-2024-XXXXX
  ORIGIN   : [City Name]
  DEST     : [City Name]
  WEIGHT   : XX.X kg
  DIMS     : LxWxH cm
  PRIORITY : [Level]
  STATUS   : [Current State]
  ```

**Label Generator:**
- ASCII-style label preview in bordered box
- Barcode represented with █ characters or actual barcode font
- QR code placeholder (actual SVG QR code)
- Print button: `[PRINT LABEL]` with keyboard shortcut hint

**Material Selection Interface:**
- Radio button list styled as `[ ]` and `[X]` checkboxes
- Options: Box sizes, bubble wrap, fragile stickers, etc.
- Cost and weight impact shown next to each option
- Recommendation engine output: `> SYSTEM RECOMMENDS: [Option]`

**Problem Resolution Screen:**
- Issue description in warning box
- Multiple choice solutions as numbered list
- Timer countdown for urgency
- Score impact preview
- Confirmation prompt before submission

### Career Progression Display

**Rank Badge (ASCII Art):**
```
╔═══════════════════════╗
║   LOGISTICS SORTER    ║
║        LEVEL 2        ║
║   ███████░░░ 70%     ║
╚═══════════════════════╝
```

**Promotion Screen:**
- Full-screen overlay when triggered
- ASCII celebration banner
- New rank display
- Unlocked features list
- Performance summary stats

### Command Input Area

**Command Line Interface:**
- Input field: `> _` with blinking cursor
- Available commands displayed as hint text
- Command history with up/down arrows
- Autocomplete suggestions
- Quick action buttons below for common tasks: `[SORT] [LABEL] [PACK] [NEXT]`

### Notifications & Alerts

**Toast Messages:**
- Slide in from top-right
- Terminal-style bordered boxes
- Icon using ASCII characters: `[!]`, `[✓]`, `[X]`
- Auto-dismiss or require acknowledgment
- Stack multiple notifications

**Modal Dialogs:**
- Center-screen overlay with backdrop
- Double-line border (`═` and `║`)
- Title bar with close option `[×]`
- Action buttons at bottom

## Interaction Patterns

**Keyboard-First Design:**
- All actions accessible via keyboard shortcuts
- Shortcuts displayed in brackets: `[P]rint`, `[S]ort`, `[N]ext`
- Tab navigation through interface
- Enter to confirm, Esc to cancel
- Number keys for quick selection

**Mouse Interactions:**
- Click package to select and view details
- Drag-and-drop for sorting into categories
- Hover shows additional info tooltips
- Right-click for context menu (optional)

**Animations (Minimal):**
- Blinking cursor in input fields (CSS animation)
- Scanline scrolling effect (subtle)
- Package state transitions: fade between views
- Score counter increments with number roll
- NO distracting flourishes or excessive motion

## Special Effects

**CRT Monitor Aesthetic:**
- Scanline overlay: thin repeating horizontal lines
- Slight screen curvature (border-radius on outer container)
- Phosphor glow on text (subtle text-shadow)
- Flicker effect on startup (one-time animation)

**Terminal Typing Effect:**
- System messages appear character-by-character
- Use for important notifications only
- Speed: ~50ms per character

## Accessibility Considerations

**High Contrast Ratios:**
- Ensure sufficient contrast despite retro aesthetic
- Text must remain readable at all sizes
- Important actions clearly distinguishable

**Screen Reader Support:**
- Semantic HTML structure
- ARIA labels for ASCII art and visual elements
- Status announcements for real-time updates
- Keyboard navigation always functional

**Focus Indicators:**
- Clear focus states using border emphasis
- Skip links for keyboard navigation
- Logical tab order through interface

## Responsive Considerations

**Desktop-First Design:**
- Primary target: 1920x1080 and above
- Minimum supported: 1366x768
- Split-panel layout works best on larger screens

**Tablet/Mobile Adaptation:**
- Stack panels vertically below 1024px
- Collapsible sidebar for package queue
- Simplified command interface with button grid
- Touch-friendly tap targets (min 44px)

This terminal simulator prioritizes authenticity, efficiency, and engaging progression mechanics through deliberate retro aesthetics and streamlined workflows.