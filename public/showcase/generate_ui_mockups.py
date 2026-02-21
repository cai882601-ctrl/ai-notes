#!/usr/bin/env python3
"""
AI Notes - Product UI Mockup Generator
Generates realistic product interface screenshots for showcase gallery.
Each image represents a specific use case with actual UI elements.
"""

from PIL import Image, ImageDraw, ImageFont
import math
import random
from pathlib import Path

# Design system colors (matching the product)
PRIMARY_GREEN = (34, 197, 94)  # #22C55E
SECONDARY_CYAN = (6, 182, 212)  # #06B6D4
BG_DARK = (10, 10, 10)  # #0A0A0A
BG_CARD = (24, 24, 27)  # #18181B
BG_MUTED = (39, 39, 42)  # #27272A
TEXT_PRIMARY = (250, 250, 250)  # #FAFAFA
TEXT_MUTED = (161, 161, 170)  # #A1A1AA
BORDER = (63, 63, 70)  # #3F3F46

# Image dimensions
WIDTH = 800
HEIGHT = 600

OUTPUT_DIR = Path("/Users/nika/Documents/测试系统项目专用/Vibe_Coding_Execution_Constitution_v1.0/ai-notes/public/showcase")

# Try to load system fonts
def get_fonts():
    """Get available fonts with fallbacks"""
    font_paths = [
        "/System/Library/Fonts/SFNSMono.ttf",
        "/System/Library/Fonts/Menlo.ttc",
        "/System/Library/Fonts/Monaco.ttf",
        "/Library/Fonts/SF-Mono-Regular.otf",
    ]

    mono_font = None
    for path in font_paths:
        try:
            mono_font = ImageFont.truetype(path, 13)
            break
        except:
            continue

    if mono_font is None:
        mono_font = ImageFont.load_default()

    # Regular fonts
    regular_paths = [
        "/System/Library/Fonts/SFNS.ttf",
        "/System/Library/Fonts/Helvetica.ttc",
        "/Library/Fonts/SF-Pro-Text-Regular.otf",
    ]

    regular_font = None
    for path in regular_paths:
        try:
            regular_font = ImageFont.truetype(path, 14)
            break
        except:
            continue

    if regular_font is None:
        regular_font = ImageFont.load_default()

    return mono_font, regular_font

MONO_FONT, REGULAR_FONT = get_fonts()

def create_base_image():
    """Create base image with dark background"""
    img = Image.new('RGB', (WIDTH, HEIGHT), BG_DARK)
    draw = ImageDraw.Draw(img)
    return img, draw

def draw_rounded_rect(draw, coords, radius, fill, outline=None):
    """Draw a rounded rectangle"""
    x1, y1, x2, y2 = coords
    # Simple approximation with regular rectangles
    draw.rectangle([x1 + radius, y1, x2 - radius, y2], fill=fill)
    draw.rectangle([x1, y1 + radius, x2, y2 - radius], fill=fill)
    # Corners
    draw.ellipse([x1, y1, x1 + radius * 2, y1 + radius * 2], fill=fill)
    draw.ellipse([x2 - radius * 2, y1, x2, y1 + radius * 2], fill=fill)
    draw.ellipse([x1, y2 - radius * 2, x1 + radius * 2, y2], fill=fill)
    draw.ellipse([x2 - radius * 2, y2 - radius * 2, x2, y2], fill=fill)

def draw_window_chrome(draw, x, y, width, height, title=""):
    """Draw macOS-style window chrome"""
    # Window background
    draw_rounded_rect(draw, [x, y, x + width, y + height], 8, BG_CARD)

    # Title bar
    draw.rectangle([x, y, x + width, y + 36], fill=BG_CARD)

    # Traffic lights
    draw.ellipse([x + 12, y + 12, x + 24, y + 24], fill=(255, 95, 87))  # Red
    draw.ellipse([x + 32, y + 12, x + 44, y + 24], fill=(255, 189, 46))  # Yellow
    draw.ellipse([x + 52, y + 12, x + 64, y + 24], fill=(39, 201, 63))  # Green

    # Title
    if title:
        draw.text((x + width // 2 - len(title) * 3, y + 10), title, fill=TEXT_MUTED, font=REGULAR_FONT)

    # Separator
    draw.line([(x, y + 36), (x + width, y + 36)], fill=BORDER, width=1)

    return y + 36  # Return content start Y

def draw_sidebar(draw, x, y, width, height, items, active_index=0):
    """Draw sidebar with folder list"""
    draw.rectangle([x, y, x + width, y + height], fill=(20, 20, 23))

    # Logo area
    draw.text((x + 16, y + 12), "AI Notes", fill=TEXT_PRIMARY, font=REGULAR_FONT)
    draw.ellipse([x + width - 28, y + 10, x + width - 14, y + 24], fill=PRIMARY_GREEN)

    # Separator
    draw.line([(x, y + 40), (x + width, y + 40)], fill=BORDER, width=1)

    # Folder items
    item_y = y + 52
    for i, item in enumerate(items):
        if i == active_index:
            draw_rounded_rect(draw, [x + 8, item_y, x + width - 8, item_y + 32], 6, (PRIMARY_GREEN[0], PRIMARY_GREEN[1], PRIMARY_GREEN[2], 30))
            draw.rectangle([x + 8, item_y, x + width - 8, item_y + 32], fill=(34, 197, 94, 25))
            text_color = PRIMARY_GREEN
        else:
            text_color = TEXT_MUTED

        # Folder icon (simple square)
        draw.rectangle([x + 16, item_y + 8, x + 28, item_y + 20], outline=text_color, width=1)
        draw.text((x + 36, item_y + 8), item, fill=text_color, font=REGULAR_FONT)
        item_y += 36

    return x + width

def draw_editor_content(draw, x, y, width, height, lines, title="Untitled"):
    """Draw editor area with markdown-style content"""
    # Editor background
    draw.rectangle([x, y, x + width, y + height], fill=BG_DARK)

    # File tab
    draw.rectangle([x, y, x + 150, y + 32], fill=BG_CARD)
    draw.text((x + 12, y + 8), f"📄 {title}", fill=TEXT_PRIMARY, font=REGULAR_FONT)
    draw.line([(x, y + 32), (x + width, y + 32)], fill=BORDER, width=1)

    # Content
    content_y = y + 48
    for line in lines:
        if line.startswith("# "):
            # H1 heading
            draw.text((x + 24, content_y), line[2:], fill=TEXT_PRIMARY, font=REGULAR_FONT)
            content_y += 28
        elif line.startswith("## "):
            # H2 heading
            draw.text((x + 24, content_y), line[3:], fill=PRIMARY_GREEN, font=REGULAR_FONT)
            content_y += 24
        elif line.startswith("- "):
            # Bullet point
            draw.ellipse([x + 28, content_y + 6, x + 34, content_y + 12], fill=TEXT_MUTED)
            draw.text((x + 42, content_y), line[2:], fill=TEXT_MUTED, font=REGULAR_FONT)
            content_y += 22
        elif line.startswith("```"):
            # Code block indicator
            draw_rounded_rect(draw, [x + 24, content_y, x + width - 24, content_y + 60], 6, BG_MUTED)
            content_y += 70
        elif line.startswith("[AI]"):
            # AI response indicator
            draw_rounded_rect(draw, [x + 24, content_y, x + width - 24, content_y + 50], 6, (34, 197, 94, 20))
            draw.rectangle([x + 24, content_y, x + width - 24, content_y + 50], fill=(34, 60, 45))
            draw.text((x + 36, content_y + 8), "✨ AI Summary", fill=PRIMARY_GREEN, font=REGULAR_FONT)
            draw.text((x + 36, content_y + 28), line[4:], fill=TEXT_MUTED, font=REGULAR_FONT)
            content_y += 60
        elif line == "---":
            draw.line([(x + 24, content_y + 8), (x + width - 24, content_y + 8)], fill=BORDER, width=1)
            content_y += 20
        elif line:
            draw.text((x + 24, content_y), line, fill=TEXT_MUTED, font=REGULAR_FONT)
            content_y += 20
        else:
            content_y += 12

def draw_ai_chat(draw, x, y, width, height, messages):
    """Draw AI chat panel"""
    draw.rectangle([x, y, x + width, y + height], fill=(18, 18, 20))

    # Header
    draw.text((x + 12, y + 10), "🤖 AI Assistant", fill=PRIMARY_GREEN, font=REGULAR_FONT)
    draw.line([(x, y + 36), (x + width, y + 36)], fill=BORDER, width=1)

    # Messages
    msg_y = y + 48
    for msg in messages:
        if msg['role'] == 'user':
            # User message (right aligned)
            draw_rounded_rect(draw, [x + width - 200, msg_y, x + width - 12, msg_y + 36], 8, (63, 63, 70))
            draw.text((x + width - 190, msg_y + 10), msg['text'][:25], fill=TEXT_PRIMARY, font=REGULAR_FONT)
        else:
            # AI message (left aligned)
            draw_rounded_rect(draw, [x + 12, msg_y, x + 220, msg_y + 50], 8, (34, 60, 45))
            draw.ellipse([x + 20, msg_y + 8, x + 32, msg_y + 20], fill=PRIMARY_GREEN)
            draw.text((x + 40, msg_y + 8), "AI", fill=TEXT_PRIMARY, font=REGULAR_FONT)
            draw.text((x + 24, msg_y + 28), msg['text'][:28], fill=TEXT_MUTED, font=REGULAR_FONT)
        msg_y += 64

    # Input field
    draw_rounded_rect(draw, [x + 12, y + height - 48, x + width - 12, y + height - 12], 8, BG_MUTED)
    draw.text((x + 24, y + height - 38), "Ask AI about your notes...", fill=TEXT_MUTED, font=REGULAR_FONT)

def generate_meeting_notes():
    """1. Meeting Notes with AI Summary"""
    img, draw = create_base_image()

    content_y = draw_window_chrome(draw, 20, 20, WIDTH - 40, HEIGHT - 40, "AI Notes")
    sidebar_end = draw_sidebar(draw, 20, content_y, 160, HEIGHT - content_y - 20,
                               ["Work", "Meetings", "Personal", "Archive"], active_index=1)

    lines = [
        "# Team Standup - Jan 30",
        "",
        "## Attendees",
        "- Alice (PM)",
        "- Bob (Dev)",
        "- Carol (Design)",
        "",
        "## Discussion Points",
        "- Sprint progress review",
        "- Blockers identified",
        "- Next week planning",
        "",
        "[AI]Key decisions: Launch date set for Feb 15",
    ]

    draw_editor_content(draw, sidebar_end, content_y, WIDTH - sidebar_end - 20, HEIGHT - content_y - 20, lines, "standup-notes.md")

    img.save(OUTPUT_DIR / "meeting-notes.png")
    print("Generated: meeting-notes.png")

def generate_research_paper():
    """2. Research Paper Analysis"""
    img, draw = create_base_image()

    content_y = draw_window_chrome(draw, 20, 20, WIDTH - 40, HEIGHT - 40, "AI Notes")
    sidebar_end = draw_sidebar(draw, 20, content_y, 160, HEIGHT - content_y - 20,
                               ["Papers", "Citations", "Notes", "Drafts"], active_index=0)

    lines = [
        "# ML Paper Review: Attention",
        "",
        "## Key Findings",
        "- Self-attention mechanism",
        "- Parallel computation",
        "- Long-range dependencies",
        "",
        "## Architecture",
        "```",
        "",
        "## My Notes",
        "- Compare with RNN approach",
        "- Test on our dataset",
        "",
        "[AI]This paper introduces transformers...",
    ]

    draw_editor_content(draw, sidebar_end, content_y, WIDTH - sidebar_end - 20, HEIGHT - content_y - 20, lines, "attention-paper.md")

    img.save(OUTPUT_DIR / "research-paper.png")
    print("Generated: research-paper.png")

def generate_brainstorming():
    """3. Creative Brainstorming"""
    img, draw = create_base_image()

    content_y = draw_window_chrome(draw, 20, 20, WIDTH - 40, HEIGHT - 40, "AI Notes")
    sidebar_end = draw_sidebar(draw, 20, content_y, 160, HEIGHT - content_y - 20,
                               ["Ideas", "Projects", "Inspiration", "Archive"], active_index=0)

    lines = [
        "# App Ideas Brainstorm",
        "",
        "## Concept: AI Study Buddy",
        "- Personalized learning paths",
        "- Spaced repetition",
        "- Progress tracking",
        "",
        "## Target Users",
        "- Students",
        "- Professionals",
        "- Lifelong learners",
        "",
        "[AI]Consider gamification elements...",
    ]

    draw_editor_content(draw, sidebar_end, content_y, WIDTH - sidebar_end - 20, HEIGHT - content_y - 20, lines, "app-ideas.md")

    img.save(OUTPUT_DIR / "brainstorming.png")
    print("Generated: brainstorming.png")

def generate_tech_docs():
    """4. Technical Documentation"""
    img, draw = create_base_image()

    content_y = draw_window_chrome(draw, 20, 20, WIDTH - 40, HEIGHT - 40, "AI Notes")
    sidebar_end = draw_sidebar(draw, 20, content_y, 160, HEIGHT - content_y - 20,
                               ["API", "Setup", "Examples", "FAQ"], active_index=0)

    lines = [
        "# API Reference",
        "",
        "## Authentication",
        "- Bearer token required",
        "- Rate limit: 100/min",
        "",
        "## Endpoints",
        "```",
        "",
        "## Response Format",
        "- JSON with status",
        "- Error codes documented",
        "",
        "[AI]Add webhook support next...",
    ]

    draw_editor_content(draw, sidebar_end, content_y, WIDTH - sidebar_end - 20, HEIGHT - content_y - 20, lines, "api-docs.md")

    img.save(OUTPUT_DIR / "tech-docs.png")
    print("Generated: tech-docs.png")

def generate_knowledge_base():
    """5. AI Knowledge Base - Focus on AI chat"""
    img, draw = create_base_image()

    content_y = draw_window_chrome(draw, 20, 20, WIDTH - 40, HEIGHT - 40, "AI Notes")
    sidebar_end = draw_sidebar(draw, 20, content_y, 140, HEIGHT - content_y - 20,
                               ["All Notes", "Recent", "Starred"], active_index=0)

    # Smaller editor
    lines = [
        "# Project Overview",
        "",
        "## Goals",
        "- Launch MVP",
        "- User testing",
        "",
        "## Timeline",
        "- Phase 1: Design",
        "- Phase 2: Dev",
    ]

    draw_editor_content(draw, sidebar_end, content_y, 280, HEIGHT - content_y - 20, lines, "project.md")

    # AI Chat panel
    messages = [
        {'role': 'user', 'text': 'Summarize my project'},
        {'role': 'ai', 'text': 'Your project has 2 phases...'},
        {'role': 'user', 'text': 'What are the risks?'},
        {'role': 'ai', 'text': 'Key risks: timeline, scope'},
    ]

    draw_ai_chat(draw, sidebar_end + 285, content_y, WIDTH - sidebar_end - 305, HEIGHT - content_y - 20, messages)

    img.save(OUTPUT_DIR / "knowledge-base.png")
    print("Generated: knowledge-base.png")

def generate_daily_journal():
    """6. Daily Journal"""
    img, draw = create_base_image()

    content_y = draw_window_chrome(draw, 20, 20, WIDTH - 40, HEIGHT - 40, "AI Notes")
    sidebar_end = draw_sidebar(draw, 20, content_y, 160, HEIGHT - content_y - 20,
                               ["2024", "January", "February", "Templates"], active_index=1)

    lines = [
        "# January 30, 2024",
        "",
        "## Morning Reflection",
        "- Grateful for good sleep",
        "- Excited about project",
        "",
        "## Today's Goals",
        "- Finish feature X",
        "- Call with team",
        "- Exercise 30 min",
        "",
        "## Evening Notes",
        "- Productive day overall",
        "",
        "[AI]Pattern: Most productive on...",
    ]

    draw_editor_content(draw, sidebar_end, content_y, WIDTH - sidebar_end - 20, HEIGHT - content_y - 20, lines, "jan-30.md")

    img.save(OUTPUT_DIR / "daily-journal.png")
    print("Generated: daily-journal.png")

def generate_project_planning():
    """7. Project Planning"""
    img, draw = create_base_image()

    content_y = draw_window_chrome(draw, 20, 20, WIDTH - 40, HEIGHT - 40, "AI Notes")
    sidebar_end = draw_sidebar(draw, 20, content_y, 160, HEIGHT - content_y - 20,
                               ["Overview", "Tasks", "Timeline", "Resources"], active_index=0)

    lines = [
        "# Product Launch Plan",
        "",
        "## Phase 1: Prep (Week 1-2)",
        "- Finalize features",
        "- QA testing",
        "- Documentation",
        "",
        "## Phase 2: Launch (Week 3)",
        "- Deploy to production",
        "- Marketing campaign",
        "- Support ready",
        "",
        "## Success Metrics",
        "- 1000 signups week 1",
        "",
        "[AI]Risk: QA timeline tight...",
    ]

    draw_editor_content(draw, sidebar_end, content_y, WIDTH - sidebar_end - 20, HEIGHT - content_y - 20, lines, "launch-plan.md")

    img.save(OUTPUT_DIR / "project-planning.png")
    print("Generated: project-planning.png")

def generate_learning_notes():
    """8. Learning Notes"""
    img, draw = create_base_image()

    content_y = draw_window_chrome(draw, 20, 20, WIDTH - 40, HEIGHT - 40, "AI Notes")
    sidebar_end = draw_sidebar(draw, 20, content_y, 160, HEIGHT - content_y - 20,
                               ["Courses", "Books", "Tutorials", "Practice"], active_index=0)

    lines = [
        "# React Fundamentals",
        "",
        "## Components",
        "- Functional vs Class",
        "- Props and State",
        "- Lifecycle methods",
        "",
        "## Hooks",
        "- useState",
        "- useEffect",
        "- useContext",
        "",
        "## Practice",
        "- Build todo app",
        "",
        "[AI]Review: useState vs useReducer",
    ]

    draw_editor_content(draw, sidebar_end, content_y, WIDTH - sidebar_end - 20, HEIGHT - content_y - 20, lines, "react-notes.md")

    img.save(OUTPUT_DIR / "learning-notes.png")
    print("Generated: learning-notes.png")

if __name__ == "__main__":
    print("=" * 50)
    print("AI Notes - Product UI Mockup Generator")
    print("=" * 50)

    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)

    generate_meeting_notes()
    generate_research_paper()
    generate_brainstorming()
    generate_tech_docs()
    generate_knowledge_base()
    generate_daily_journal()
    generate_project_planning()
    generate_learning_notes()

    print("=" * 50)
    print("All 8 UI mockup images generated!")
    print(f"Output: {OUTPUT_DIR}")
