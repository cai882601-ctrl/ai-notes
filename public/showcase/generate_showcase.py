#!/usr/bin/env python3
"""
Neural Cartography - Showcase Image Generator
Based on the design philosophy for AI Notes product

Uses Pillow (PIL) for pure Python image generation.
Generates 8 unique abstract visualizations representing different use cases.
"""

from PIL import Image, ImageDraw, ImageFilter, ImageFont
import math
import random
from pathlib import Path

# Design system colors (RGB)
PRIMARY_GREEN = (34, 197, 94)  # #22C55E
SECONDARY_CYAN = (6, 182, 212)  # #06B6D4
BG_DARK = (10, 10, 10)  # #0A0A0A

# Image dimensions
WIDTH = 800
HEIGHT = 600

OUTPUT_DIR = Path("/Users/nika/Documents/测试系统项目专用/Vibe_Coding_Execution_Constitution_v1.0/ai-notes/public/showcase")

def lerp_color(c1, c2, t):
    """Linear interpolation between two colors"""
    return tuple(int(c1[i] + (c2[i] - c1[i]) * t) for i in range(3))

def create_base_image():
    """Create base image with dark gradient background"""
    img = Image.new('RGBA', (WIDTH, HEIGHT), (8, 8, 12, 255))
    draw = ImageDraw.Draw(img)

    # Add subtle gradient effect
    for y in range(HEIGHT):
        t = y / HEIGHT
        r = int(8 + t * 4)
        g = int(8 + t * 7)
        b = int(12 + t * 8)
        draw.line([(0, y), (WIDTH, y)], fill=(r, g, b, 255))

    return img, draw

def draw_glow_circle(img, x, y, radius, color, intensity=0.6):
    """Draw a soft glowing circle using Gaussian blur"""
    # Create a separate layer for the glow
    glow = Image.new('RGBA', img.size, (0, 0, 0, 0))
    glow_draw = ImageDraw.Draw(glow)

    # Draw multiple circles with decreasing alpha for glow effect
    for i in range(15, 0, -1):
        r = int(radius * (i / 8))
        alpha = int(255 * intensity * (1 - i / 20) * 0.4)
        if alpha > 0:
            glow_draw.ellipse(
                [x - r, y - r, x + r, y + r],
                fill=(*color, alpha)
            )

    # Apply blur
    glow = glow.filter(ImageFilter.GaussianBlur(radius=radius * 0.3))

    # Composite onto main image
    img.paste(Image.alpha_composite(Image.new('RGBA', img.size, (0, 0, 0, 0)), glow), (0, 0), glow)

def draw_node(draw, x, y, size, color, alpha=230):
    """Draw a solid node point"""
    draw.ellipse(
        [x - size, y - size, x + size, y + size],
        fill=(*color, alpha)
    )

def draw_line(draw, x1, y1, x2, y2, color, alpha=100, width=1):
    """Draw a line with given color and alpha"""
    draw.line([(x1, y1), (x2, y2)], fill=(*color, alpha), width=width)

def generate_meeting_notes():
    """1. Meeting Notes - Interconnected conversation nodes"""
    img, draw = create_base_image()
    random.seed(42)

    # Create node positions
    nodes = []
    for i in range(18):
        x = random.randint(80, WIDTH - 80)
        y = random.randint(80, HEIGHT - 80)
        size = random.uniform(6, 18)
        nodes.append((x, y, size))

    # Draw connections between nearby nodes
    for i, (x1, y1, s1) in enumerate(nodes):
        for j, (x2, y2, s2) in enumerate(nodes[i+1:], i+1):
            dist = math.sqrt((x2-x1)**2 + (y2-y1)**2)
            if dist < 180:
                t = i / len(nodes)
                color = lerp_color(PRIMARY_GREEN, SECONDARY_CYAN, t)
                alpha = int(80 * (1 - dist / 180))
                draw_line(draw, x1, y1, x2, y2, color, alpha, 1)

    # Draw nodes with glow
    for i, (x, y, size) in enumerate(nodes):
        t = i / len(nodes)
        color = lerp_color(PRIMARY_GREEN, SECONDARY_CYAN, t)
        draw_glow_circle(img, int(x), int(y), int(size * 2.5), color, 0.5)
        draw = ImageDraw.Draw(img)  # Refresh draw after compositing
        draw_node(draw, x, y, size * 0.4, color)

    img.save(OUTPUT_DIR / "meeting-notes.png")
    print("Generated: meeting-notes.png")

def generate_research_paper():
    """2. Research Paper - Layered citation network"""
    img, draw = create_base_image()
    random.seed(123)

    # Create layered horizontal bands
    layers = 5
    nodes_per_layer = [3, 5, 8, 5, 3]
    all_nodes = []

    for layer in range(layers):
        y = 70 + layer * (HEIGHT - 140) / (layers - 1)
        n_nodes = nodes_per_layer[layer]
        layer_nodes = []
        for i in range(n_nodes):
            x = 70 + (i + 0.5) * (WIDTH - 140) / n_nodes
            x += random.uniform(-15, 15)
            layer_nodes.append((x, y))
        all_nodes.append(layer_nodes)

    # Draw connections between layers
    for layer in range(layers - 1):
        for x1, y1 in all_nodes[layer]:
            for x2, y2 in all_nodes[layer + 1]:
                if random.random() > 0.4:
                    t = layer / layers
                    color = lerp_color(PRIMARY_GREEN, SECONDARY_CYAN, t)
                    draw_line(draw, x1, y1, x2, y2, color, 50, 1)

    # Draw horizontal reference lines
    for i in range(10):
        y = 40 + i * (HEIGHT - 80) / 9
        draw_line(draw, 30, y, WIDTH - 30, y, SECONDARY_CYAN, 12, 1)

    # Draw nodes
    for layer, layer_nodes in enumerate(all_nodes):
        t = layer / layers
        color = lerp_color(PRIMARY_GREEN, SECONDARY_CYAN, t)
        for x, y in layer_nodes:
            size = 10 - abs(layer - 2) * 1.5
            draw_glow_circle(img, int(x), int(y), int(size * 2.5), color, 0.45)
            draw = ImageDraw.Draw(img)
            draw_node(draw, x, y, size * 0.5, color)

    img.save(OUTPUT_DIR / "research-paper.png")
    print("Generated: research-paper.png")

def generate_brainstorming():
    """3. Creative Brainstorming - Explosive radial patterns"""
    img, draw = create_base_image()
    random.seed(456)

    cx, cy = WIDTH * 0.45, HEIGHT * 0.5

    # Orbiting rings
    for r in [100, 180, 260]:
        for angle in range(0, 360, 3):
            rad = math.radians(angle)
            x = cx + math.cos(rad) * r
            y = cy + math.sin(rad) * r
            alpha = int(25 + 10 * math.sin(angle * 0.1))
            draw.ellipse([x-1, y-1, x+1, y+1], fill=(*SECONDARY_CYAN, alpha))

    # Radial explosion lines
    for i in range(50):
        angle = i * 2 * math.pi / 50 + random.uniform(-0.1, 0.1)
        length = random.uniform(80, 320)
        x2 = cx + math.cos(angle) * length
        y2 = cy + math.sin(angle) * length
        t = i / 50
        color = lerp_color(PRIMARY_GREEN, SECONDARY_CYAN, t)
        alpha = int(40 + random.uniform(0, 40))
        draw_line(draw, cx, cy, x2, y2, color, alpha, 1)

    # Scattered idea nodes along rays
    for i in range(35):
        angle = random.uniform(0, 2 * math.pi)
        dist = random.uniform(50, 280)
        x = cx + math.cos(angle) * dist
        y = cy + math.sin(angle) * dist
        size = random.uniform(4, 12)
        t = dist / 280
        color = lerp_color(PRIMARY_GREEN, SECONDARY_CYAN, t)
        draw_glow_circle(img, int(x), int(y), int(size * 2), color, 0.4)
        draw = ImageDraw.Draw(img)

    # Central core glow
    draw_glow_circle(img, int(cx), int(cy), 60, PRIMARY_GREEN, 0.7)
    draw = ImageDraw.Draw(img)
    draw_node(draw, cx, cy, 15, (255, 255, 255), 200)

    img.save(OUTPUT_DIR / "brainstorming.png")
    print("Generated: brainstorming.png")

def generate_tech_docs():
    """4. Technical Documentation - Precise geometric grid"""
    img, draw = create_base_image()
    random.seed(789)

    # Grid system
    grid_size = 50
    margin = 50

    # Draw subtle grid
    for x in range(margin, WIDTH - margin, grid_size):
        draw_line(draw, x, margin, x, HEIGHT - margin, SECONDARY_CYAN, 15, 1)
    for y in range(margin, HEIGHT - margin, grid_size):
        draw_line(draw, margin, y, WIDTH - margin, y, SECONDARY_CYAN, 15, 1)

    # Highlight certain grid intersections with squares
    highlighted = []
    for x in range(margin, WIDTH - margin, grid_size):
        for y in range(margin, HEIGHT - margin, grid_size):
            if random.random() > 0.75:
                highlighted.append((x, y))
                t = (x - margin) / (WIDTH - 2 * margin)
                color = lerp_color(PRIMARY_GREEN, SECONDARY_CYAN, t)
                size = random.choice([4, 6, 8])
                draw_glow_circle(img, x, y, size * 2, color, 0.35)
                draw = ImageDraw.Draw(img)
                draw.rectangle([x - size, y - size, x + size, y + size], fill=(*color, 200))

    # Add connecting lines forming a "circuit"
    for i in range(len(highlighted) - 1):
        x1, y1 = highlighted[i]
        x2, y2 = highlighted[i + 1]
        if abs(x1 - x2) <= grid_size * 2 and abs(y1 - y2) <= grid_size * 2:
            draw_line(draw, x1, y1, x2, y2, PRIMARY_GREEN, 100, 2)

    img.save(OUTPUT_DIR / "tech-docs.png")
    print("Generated: tech-docs.png")

def generate_knowledge_base():
    """5. AI Knowledge Base - Neural network topology"""
    img, draw = create_base_image()
    random.seed(101)

    # Create neural network layers
    layers = [4, 7, 10, 7, 4]
    all_nodes = []

    for i, n_nodes in enumerate(layers):
        x = 90 + i * (WIDTH - 180) / (len(layers) - 1)
        layer_nodes = []
        for j in range(n_nodes):
            y = HEIGHT/2 + (j - n_nodes/2 + 0.5) * 50
            layer_nodes.append((x, y))
        all_nodes.append(layer_nodes)

    # Draw all connections with varying opacity
    for i in range(len(all_nodes) - 1):
        for x1, y1 in all_nodes[i]:
            for x2, y2 in all_nodes[i + 1]:
                alpha = random.randint(15, 50)
                t = i / len(all_nodes)
                color = lerp_color(PRIMARY_GREEN, SECONDARY_CYAN, t)
                draw_line(draw, x1, y1, x2, y2, color, alpha, 1)

    # Draw nodes with activation-like intensity
    for i, layer_nodes in enumerate(all_nodes):
        t = i / len(all_nodes)
        base_color = lerp_color(PRIMARY_GREEN, SECONDARY_CYAN, t)
        for x, y in layer_nodes:
            intensity = random.uniform(0.4, 1.0)
            size = 6 + intensity * 6
            draw_glow_circle(img, int(x), int(y), int(size * 2.5), base_color, intensity * 0.5)
            draw = ImageDraw.Draw(img)
            draw_node(draw, x, y, size * 0.4, base_color, int(intensity * 255))

    # Add subtle data flow particles
    for _ in range(60):
        x = random.uniform(70, WIDTH - 70)
        y = random.uniform(70, HEIGHT - 70)
        size = random.uniform(1, 2)
        alpha = random.randint(30, 80)
        draw.ellipse([x-size, y-size, x+size, y+size], fill=(*SECONDARY_CYAN, alpha))

    img.save(OUTPUT_DIR / "knowledge-base.png")
    print("Generated: knowledge-base.png")

def generate_daily_journal():
    """6. Daily Journal - Organic flowing curves"""
    img, draw = create_base_image()
    random.seed(202)

    # Generate multiple flowing curves representing thoughts
    for curve_i in range(14):
        points = []
        y_base = 60 + curve_i * (HEIGHT - 120) / 13
        for i in range(12):
            x = 50 + i * (WIDTH - 100) / 11
            y = y_base + math.sin(i * 0.6 + curve_i * 0.4) * 25 + random.uniform(-10, 10)
            points.append((x, y))

        t = curve_i / 14
        color = lerp_color(PRIMARY_GREEN, SECONDARY_CYAN, t)
        alpha = int(60 + random.uniform(0, 40))

        # Draw curve as connected line segments
        for i in range(len(points) - 1):
            draw_line(draw, points[i][0], points[i][1], points[i+1][0], points[i+1][1], color, alpha, 2)

    # Add gentle circular accents
    for _ in range(25):
        x = random.uniform(80, WIDTH - 80)
        y = random.uniform(80, HEIGHT - 80)
        size = random.uniform(8, 25)
        t = y / HEIGHT
        color = lerp_color(PRIMARY_GREEN, SECONDARY_CYAN, t)
        draw_glow_circle(img, int(x), int(y), int(size), color, 0.2)
        draw = ImageDraw.Draw(img)

    # Subtle time markers on left edge
    for i in range(7):
        y = 60 + i * (HEIGHT - 120) / 6
        draw.ellipse([36, y-3, 44, y+3], fill=(*PRIMARY_GREEN, 100))
        draw_line(draw, 48, y, 90, y, PRIMARY_GREEN, 30, 1)

    img.save(OUTPUT_DIR / "daily-journal.png")
    print("Generated: daily-journal.png")

def generate_project_planning():
    """7. Project Planning - Structured timeline flows"""
    img, draw = create_base_image()
    random.seed(303)

    # Main timeline
    timeline_y = HEIGHT / 2
    draw_line(draw, 50, timeline_y, WIDTH - 50, timeline_y, PRIMARY_GREEN, 120, 3)

    # Milestone nodes along timeline
    milestones = 6
    for i in range(milestones):
        x = 90 + i * (WIDTH - 180) / (milestones - 1)
        t = i / milestones
        color = lerp_color(PRIMARY_GREEN, SECONDARY_CYAN, t)

        # Main node
        draw_glow_circle(img, int(x), int(timeline_y), 22, color, 0.55)
        draw = ImageDraw.Draw(img)
        draw_node(draw, x, timeline_y, 7, color)

        # Sub-tasks branching up and down
        n_tasks = random.randint(2, 4)
        for j in range(n_tasks):
            direction = 1 if j % 2 == 0 else -1
            task_y = timeline_y + direction * (35 + j * 22)
            draw_line(draw, x, timeline_y, x, task_y, color, 80, 1)

            size = random.uniform(3, 6)
            draw_glow_circle(img, int(x), int(task_y), int(size * 2), SECONDARY_CYAN, 0.35)
            draw = ImageDraw.Draw(img)
            draw_node(draw, x, task_y, size * 0.5, SECONDARY_CYAN, 180)

    # Progress indicator
    progress_width = WIDTH * 0.55
    for px in range(50, int(50 + progress_width), 3):
        alpha = int(80 * (1 - (px - 50) / progress_width))
        draw.rectangle([px, timeline_y - 4, px + 2, timeline_y + 4], fill=(*PRIMARY_GREEN, alpha))

    img.save(OUTPUT_DIR / "project-planning.png")
    print("Generated: project-planning.png")

def generate_learning_notes():
    """8. Learning Notes - Branching knowledge tree"""
    img, draw = create_base_image()
    random.seed(404)

    # Root at center-left
    root_x, root_y = 110, HEIGHT / 2
    branches_to_draw = []

    def collect_branch(x, y, angle, length, depth, max_depth):
        if depth > max_depth or length < 15:
            return

        end_x = x + math.cos(angle) * length
        end_y = y + math.sin(angle) * length

        t = depth / max_depth
        color = lerp_color(PRIMARY_GREEN, SECONDARY_CYAN, t)
        branches_to_draw.append({
            'start': (x, y),
            'end': (end_x, end_y),
            'color': color,
            'alpha': int(100 - depth * 12),
            'width': max(1, 4 - depth),
            'size': max(3, 10 - depth * 2),
            'depth': depth
        })

        # Recursively collect sub-branches
        n_branches = random.randint(1, 3) if depth < max_depth else 0
        for _ in range(n_branches):
            new_angle = angle + random.uniform(-0.55, 0.55)
            new_length = length * random.uniform(0.6, 0.8)
            collect_branch(end_x, end_y, new_angle, new_length, depth + 1, max_depth)

    # Collect main branches
    for i in range(5):
        angle = -0.65 + i * 0.32
        length = random.uniform(90, 140)
        collect_branch(root_x, root_y, angle, length, 0, 4)

    # Draw branches (lines first, then nodes)
    for branch in branches_to_draw:
        draw_line(draw, branch['start'][0], branch['start'][1],
                  branch['end'][0], branch['end'][1],
                  branch['color'], branch['alpha'], branch['width'])

    # Draw nodes
    for branch in branches_to_draw:
        draw_glow_circle(img, int(branch['end'][0]), int(branch['end'][1]),
                         int(branch['size'] * 2), branch['color'], 0.4 - branch['depth'] * 0.06)
        draw = ImageDraw.Draw(img)
        draw_node(draw, branch['end'][0], branch['end'][1],
                  branch['size'] * 0.35, branch['color'])

    # Root node
    draw_glow_circle(img, int(root_x), int(root_y), 28, PRIMARY_GREEN, 0.65)
    draw = ImageDraw.Draw(img)
    draw_node(draw, root_x, root_y, 10, PRIMARY_GREEN)

    img.save(OUTPUT_DIR / "learning-notes.png")
    print("Generated: learning-notes.png")

if __name__ == "__main__":
    print("=" * 50)
    print("Neural Cartography - Showcase Image Generator")
    print("=" * 50)

    # Ensure output directory exists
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
    print("All 8 showcase images generated successfully!")
    print(f"Output directory: {OUTPUT_DIR}")
