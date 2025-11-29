# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is a Slidev presentation project about using Effect to improve frontend application stability and maintainability. The presentation is in Traditional Chinese and is designed for JSDC 2025.

## Technology Stack

- **Slidev**: Framework for creating slides from markdown
- **Effect**: TypeScript library for type-safe error handling and flow control (the subject of the presentation)
- **Vue 3**: Used by Slidev for rendering
- **UnoCSS**: Utility-first CSS framework with Wind4 preset
- **pnpm**: Package manager (version 10.22.0)

## Key Commands

```bash
# Install dependencies
pnpm install

# Start development server (opens browser automatically)
pnpm dev

# Build for production
pnpm build

# Export slides to PDF
pnpm export
```

## Project Structure

- **slides.md**: Main presentation content file (all slide content in markdown)
- **theme/**: Custom Slidev theme with layouts (cover, section, intro, fact, quote, statement, image-bottom)
- **snippets/**: TypeScript code examples demonstrating Effect usage
- **setup/**: Slidev configuration (syntax highlighting theme)
- **public/**: Static assets (images, profile photo)
- **uno.config.ts**: UnoCSS configuration with custom code font size utilities
- **.clinerules/**: Contains presentation best practices guide

## Slidev Architecture

The presentation uses Slidev's markdown-based slide system:

1. **Frontmatter**: Top of slides.md contains theme selection, fonts, SEO metadata, and feature flags
2. **Slide Delimiters**: Slides are separated by `---`
3. **Layouts**: Each slide can specify a layout (e.g., `layout: cover`, `layout: section`)
4. **Custom Theme**: The `./theme` directory extends Seriph theme with custom layouts and styles

## Custom Theme Components

The custom theme includes several Vue layout components:
- `cover.vue`: Title/cover slides
- `section.vue`: Section dividers
- `intro.vue`: Introduction slides
- `fact.vue`: Fact/statistics slides
- `quote.vue`: Quote slides
- `statement.vue`: Statement slides
- `image-bottom.vue`: Slides with images at the bottom

## Code Examples

The `snippets/` directory contains Effect.ts examples that are referenced in slides:
- `effect-raw-fetch.ts`: Demonstrates type-safe error handling with Effect
- `kanban-query.ts`: Shows advanced flow control with retries and concurrency

These snippets use special `// #region` comments to mark code sections that are embedded in slides.

## Presentation Best Practices

Follow guidelines in `.clinerules/slide-best-practices.md`:
- Keep agendas to 5-7 main points
- Use short phrases without periods for bullet points
- Break complex topics into multiple focused slides
- Prefer markdown syntax over HTML
- Use `image-left` or similar layouts for visual context
- Keep code snippets minimal and focused

## Syntax Highlighting

Shiki is configured in `setup/shiki.ts` with the `dracula-soft` theme for code syntax highlighting.

## UnoCSS Utilities

Custom utilities for code font sizing:
- `code-lg`: Sets code font size to 1.125rem
- `code-xl`: Sets code font size to 1.25rem

Use these in slide content to adjust code readability.

## Working with Slides

When editing slides.md:
1. Each slide section starts after `---`
2. Use `layout:` frontmatter to choose layout
3. Code blocks support line highlighting: `{*|1-3|5}` means "show all, then highlight 1-3, then highlight 5"
4. Use `::div{.class}` syntax for styled containers
5. Icons use format `<tabler-brand-github />` (from @iconify-json/tabler)

## Common Patterns

**Adding a new slide:**
```markdown
---
layout: center
---

# Slide Title

Content here
```

**Code with progressive highlighting:**
```markdown
```ts {*|1-3|5-7}
// First show all
// Then highlight lines 1-3
// Then highlight lines 5-7
\```
```

**Two-column layout:**
```markdown
---
layout: two-cols
---

Left column content

::right::

Right column content
```
