#!/usr/bin/env python3
"""
Ethereal Elevation Asset Generator
Generates visual assets for Craft.do-style note editor

Following the design philosophy:
- Soft gradients from sky-blue to white
- Layered translucency for depth
- Soft, precise forms with rounded corners
- Sacred white space as atmosphere
"""

from PIL import Image, ImageDraw, ImageFilter, ImageFont
import math
import random
import os

# Ensure output directory exists
OUTPUT_DIR = os.path.join(os.path.dirname(os.path.dirname(__file__)), 'public', 'assets', 'design')
os.makedirs(OUTPUT_DIR, exist_ok=True)

# Color palette - Ethereal Elevation
COLORS = {
    'sky_light': (232, 244, 253),      # #E8F4FD
    'sky_mid': (219, 234, 254),        # #DBEAFE
    'mist': (245, 250, 253),           # #F5FAFD
    'white': (255, 255, 255),          # #FFFFFF
    'cloud': (255, 255, 255, 180),     # Semi-transparent white
    'shadow': (0, 0, 0, 8),            # Very subtle shadow
    'cream': (253, 246, 227),          # #FDF6E3
    'lavender': (224, 231, 255),       # #E0E7FF
    'mint': (209, 250, 229),           # #D1FAE5
    'peach': (254, 226, 226),          # #FEE2E2
    'sky': (219, 234, 254),            # #DBEAFE
}


def create_gradient_background(width=1920, height=1080):
    """Create the main ethereal gradient background"""
    img = Image.new('RGB', (width, height), COLORS['white'])
    draw = ImageDraw.Draw(img)

    # Create vertical gradient from sky_light to white
    for y in range(height):
        # Ease-out curve for smoother transition
        progress = y / height
        eased = 1 - (1 - progress) ** 2  # Quadratic ease-out

        r = int(COLORS['sky_light'][0] + (COLORS['white'][0] - COLORS['sky_light'][0]) * eased)
        g = int(COLORS['sky_light'][1] + (COLORS['white'][1] - COLORS['sky_light'][1]) * eased)
        b = int(COLORS['sky_light'][2] + (COLORS['white'][2] - COLORS['sky_light'][2]) * eased)

        draw.line([(0, y), (width, y)], fill=(r, g, b))

    # Add subtle radial glow from center-top
    glow = Image.new('RGBA', (width, height), (0, 0, 0, 0))
    glow_draw = ImageDraw.Draw(glow)

    center_x, center_y = width // 2, 0
    max_radius = int(height * 0.8)

    for radius in range(max_radius, 0, -5):
        alpha = int(15 * (1 - radius / max_radius))
        glow_draw.ellipse(
            [center_x - radius, center_y - radius // 2,
             center_x + radius, center_y + radius],
            fill=(255, 255, 255, alpha)
        )

    glow = glow.filter(ImageFilter.GaussianBlur(50))
    img.paste(Image.alpha_composite(img.convert('RGBA'), glow).convert('RGB'))

    return img


def create_paper_texture(width=800, height=600, opacity=0.03):
    """Create subtle paper texture overlay"""
    img = Image.new('RGBA', (width, height), (0, 0, 0, 0))

    # Create noise pattern
    random.seed(42)  # Consistent texture

    for x in range(0, width, 2):
        for y in range(0, height, 2):
            # Subtle grain
            if random.random() > 0.7:
                gray = random.randint(200, 255)
                alpha = int(255 * opacity * random.random())
                img.putpixel((x, y), (gray, gray, gray, alpha))

    # Blur for softness
    img = img.filter(ImageFilter.GaussianBlur(0.5))

    return img


def create_cloud(size=200):
    """Create a single soft cloud shape"""
    img = Image.new('RGBA', (size * 3, size * 2), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)

    # Create cloud from overlapping circles
    circles = [
        (size * 0.8, size, size * 0.5),
        (size * 1.2, size * 0.9, size * 0.6),
        (size * 1.6, size, size * 0.55),
        (size * 2.0, size * 0.95, size * 0.45),
        (size * 1.0, size * 0.85, size * 0.35),
        (size * 1.5, size * 0.8, size * 0.4),
    ]

    # Draw cloud body
    for cx, cy, r in circles:
        draw.ellipse(
            [cx - r, cy - r, cx + r, cy + r],
            fill=(255, 255, 255, 200)
        )

    # Apply heavy blur for soft, dreamy effect
    img = img.filter(ImageFilter.GaussianBlur(15))

    return img


def create_decorative_clouds():
    """Create a composition with multiple floating clouds"""
    width, height = 1200, 400
    img = Image.new('RGBA', (width, height), (0, 0, 0, 0))

    # Place clouds at different positions and scales
    cloud_configs = [
        (50, 100, 0.6),
        (350, 50, 0.8),
        (700, 120, 0.5),
        (950, 80, 0.7),
    ]

    for x, y, scale in cloud_configs:
        cloud = create_cloud(int(150 * scale))
        # Resize for variety
        new_size = (int(cloud.width * scale), int(cloud.height * scale))
        cloud = cloud.resize(new_size, Image.Resampling.LANCZOS)
        img.paste(cloud, (x, y), cloud)

    return img


def create_style_preview(color_name, color_value, size=120):
    """Create a style preview thumbnail"""
    # Add padding for shadow
    padding = 20
    full_size = size + padding * 2

    img = Image.new('RGBA', (full_size, full_size), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)

    # Draw shadow
    shadow_offset = 4
    corner_radius = 16

    # Shadow rectangle (slightly offset)
    shadow = Image.new('RGBA', (full_size, full_size), (0, 0, 0, 0))
    shadow_draw = ImageDraw.Draw(shadow)
    shadow_draw.rounded_rectangle(
        [padding + shadow_offset, padding + shadow_offset,
         padding + size + shadow_offset, padding + size + shadow_offset],
        radius=corner_radius,
        fill=(0, 0, 0, 25)
    )
    shadow = shadow.filter(ImageFilter.GaussianBlur(8))
    img = Image.alpha_composite(img, shadow)

    # Draw main card
    draw = ImageDraw.Draw(img)

    # Background color
    if len(color_value) == 3:
        fill_color = color_value + (255,)
    else:
        fill_color = color_value

    draw.rounded_rectangle(
        [padding, padding, padding + size, padding + size],
        radius=corner_radius,
        fill=fill_color
    )

    # Add subtle inner glow/highlight at top
    highlight = Image.new('RGBA', (full_size, full_size), (0, 0, 0, 0))
    h_draw = ImageDraw.Draw(highlight)
    h_draw.rounded_rectangle(
        [padding + 2, padding + 2, padding + size - 2, padding + size // 3],
        radius=corner_radius - 2,
        fill=(255, 255, 255, 30)
    )
    highlight = highlight.filter(ImageFilter.GaussianBlur(5))
    img = Image.alpha_composite(img, highlight)

    # Add text lines to simulate content
    draw = ImageDraw.Draw(img)
    line_color = (0, 0, 0, 40)
    line_y_start = padding + 35

    for i, line_width in enumerate([0.6, 0.8, 0.4, 0.5]):
        line_y = line_y_start + i * 18
        if line_y + 8 < padding + size - 15:
            draw.rounded_rectangle(
                [padding + 15, line_y,
                 padding + 15 + int((size - 30) * line_width), line_y + 6],
                radius=3,
                fill=line_color
            )

    return img


def create_all_style_previews():
    """Create all style preview thumbnails"""
    styles = {
        'default': COLORS['white'],
        'cream': COLORS['cream'],
        'lavender': COLORS['lavender'],
        'mint': COLORS['mint'],
        'peach': COLORS['peach'],
        'sky': COLORS['sky'],
    }

    previews = {}
    for name, color in styles.items():
        previews[name] = create_style_preview(name, color)

    return previews


def create_floating_card_shadow(width=800, height=100):
    """Create a reusable card shadow element"""
    img = Image.new('RGBA', (width, height), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)

    # Multi-layered shadow for depth
    layers = [
        (0, 4, 6, 13),    # Subtle close shadow
        (0, 10, 15, 20),  # Medium shadow
        (0, 25, 50, 30),  # Deep ambient shadow
    ]

    for offset_x, offset_y, blur, alpha in layers:
        shadow = Image.new('RGBA', (width, height), (0, 0, 0, 0))
        s_draw = ImageDraw.Draw(shadow)
        s_draw.rounded_rectangle(
            [50 + offset_x, 10 + offset_y, width - 50 + offset_x, height - 10 + offset_y],
            radius=24,
            fill=(0, 0, 0, alpha)
        )
        shadow = shadow.filter(ImageFilter.GaussianBlur(blur))
        img = Image.alpha_composite(img, shadow)

    return img


def create_editor_card_mockup():
    """Create a full editor card mockup with shadow and content"""
    width, height = 800, 600
    padding = 60
    full_width = width + padding * 2
    full_height = height + padding * 2

    # Background with gradient
    bg = create_gradient_background(full_width, full_height)
    img = bg.convert('RGBA')

    # Create card shadow
    card_shadow = Image.new('RGBA', (full_width, full_height), (0, 0, 0, 0))

    layers = [
        (0, 4, 6, 13),
        (0, 10, 15, 20),
        (0, 25, 50, 30),
    ]

    for offset_x, offset_y, blur, alpha in layers:
        shadow = Image.new('RGBA', (full_width, full_height), (0, 0, 0, 0))
        s_draw = ImageDraw.Draw(shadow)
        s_draw.rounded_rectangle(
            [padding + offset_x, padding + offset_y,
             padding + width + offset_x, padding + height + offset_y],
            radius=24,
            fill=(0, 0, 0, alpha)
        )
        shadow = shadow.filter(ImageFilter.GaussianBlur(blur))
        card_shadow = Image.alpha_composite(card_shadow, shadow)

    img = Image.alpha_composite(img, card_shadow)

    # Draw white card
    draw = ImageDraw.Draw(img)
    draw.rounded_rectangle(
        [padding, padding, padding + width, padding + height],
        radius=24,
        fill=(255, 255, 255, 255)
    )

    # Add content lines
    content_padding = 48
    line_y = padding + content_padding

    # Title line
    draw.rounded_rectangle(
        [padding + content_padding, line_y,
         padding + content_padding + 200, line_y + 24],
        radius=4,
        fill=(30, 30, 30, 180)
    )

    # Body lines
    line_y += 60
    for line_width in [0.9, 0.7, 0.85, 0.6, 0.75, 0.5]:
        draw.rounded_rectangle(
            [padding + content_padding, line_y,
             padding + content_padding + int((width - content_padding * 2) * line_width), line_y + 12],
            radius=3,
            fill=(100, 100, 100, 60)
        )
        line_y += 28

    return img


def main():
    """Generate all assets"""
    print("🎨 Generating Ethereal Elevation assets...")

    # 1. Gradient background (for CSS/web use - create smaller version)
    print("  → Creating gradient background...")
    gradient = create_gradient_background(1920, 1080)
    gradient.save(os.path.join(OUTPUT_DIR, 'gradient_background.png'), 'PNG', optimize=True)

    # Also create a smaller web-optimized version
    gradient_small = gradient.resize((960, 540), Image.Resampling.LANCZOS)
    gradient_small.save(os.path.join(OUTPUT_DIR, 'gradient_background_small.png'), 'PNG', optimize=True)

    # 2. Paper texture overlay
    print("  → Creating paper texture...")
    texture = create_paper_texture(800, 600)
    texture.save(os.path.join(OUTPUT_DIR, 'paper_texture.png'), 'PNG', optimize=True)

    # 3. Decorative clouds
    print("  → Creating decorative clouds...")
    clouds = create_decorative_clouds()
    clouds.save(os.path.join(OUTPUT_DIR, 'clouds_decoration.png'), 'PNG', optimize=True)

    # Single cloud for versatile use
    single_cloud = create_cloud(200)
    single_cloud.save(os.path.join(OUTPUT_DIR, 'cloud_single.png'), 'PNG', optimize=True)

    # 4. Style preview thumbnails
    print("  → Creating style previews...")
    previews = create_all_style_previews()
    for name, preview in previews.items():
        preview.save(os.path.join(OUTPUT_DIR, f'style_preview_{name}.png'), 'PNG', optimize=True)

    # 5. Card shadow element
    print("  → Creating card shadow...")
    shadow = create_floating_card_shadow()
    shadow.save(os.path.join(OUTPUT_DIR, 'card_shadow.png'), 'PNG', optimize=True)

    # 6. Full editor mockup
    print("  → Creating editor card mockup...")
    mockup = create_editor_card_mockup()
    mockup.save(os.path.join(OUTPUT_DIR, 'editor_card_mockup.png'), 'PNG', optimize=True)

    print("✅ All assets generated successfully!")
    print(f"   Output directory: {OUTPUT_DIR}")


if __name__ == '__main__':
    main()
