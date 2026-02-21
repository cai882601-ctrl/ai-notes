/**
 * Atmospheric Reverie - Backdrop Generator
 * Creates 5 photo-realistic backdrop images with depth and atmospheric perspective
 */

/* eslint-disable @typescript-eslint/no-require-imports */
const { createCanvas } = require('canvas');
const fs = require('fs');
const path = require('path');

const WIDTH = 1920;
const HEIGHT = 1080;

// Ensure output directory exists
const outputDir = path.join(__dirname, '../public/backdrops');
if (!fs.existsSync(outputDir)) {
  fs.mkdirSync(outputDir, { recursive: true });
}

// Helper: Create radial gradient
function createRadialGradient(ctx, cx, cy, r1, cx2, cy2, r2, colorStops) {
  const gradient = ctx.createRadialGradient(cx, cy, r1, cx2, cy2, r2);
  colorStops.forEach(([offset, color]) => gradient.addColorStop(offset, color));
  return gradient;
}

// Helper: Create linear gradient
function createLinearGradient(ctx, x1, y1, x2, y2, colorStops) {
  const gradient = ctx.createLinearGradient(x1, y1, x2, y2);
  colorStops.forEach(([offset, color]) => gradient.addColorStop(offset, color));
  return gradient;
}

// Helper: Draw soft bokeh circles
function drawBokeh(ctx, circles) {
  circles.forEach(({ x, y, radius, color, opacity }) => {
    const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius);
    gradient.addColorStop(0, color.replace(')', `, ${opacity})`).replace('rgb', 'rgba'));
    gradient.addColorStop(0.7, color.replace(')', `, ${opacity * 0.3})`).replace('rgb', 'rgba'));
    gradient.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();
  });
}

// Helper: Draw atmospheric layers
function drawAtmosphericLayers(ctx, layers) {
  layers.forEach(({ y, height, color, opacity }) => {
    const gradient = ctx.createLinearGradient(0, y, 0, y + height);
    gradient.addColorStop(0, color.replace(')', `, ${opacity})`).replace('rgb', 'rgba'));
    gradient.addColorStop(1, color.replace(')', `, 0)`).replace('rgb', 'rgba'));
    ctx.fillStyle = gradient;
    ctx.fillRect(0, y, WIDTH, height);
  });
}

// Helper: Draw subtle noise texture
function addNoiseTexture(ctx, opacity = 0.02) {
  const imageData = ctx.getImageData(0, 0, WIDTH, HEIGHT);
  const data = imageData.data;
  for (let i = 0; i < data.length; i += 4) {
    const noise = (Math.random() - 0.5) * 20 * opacity;
    data[i] = Math.max(0, Math.min(255, data[i] + noise));
    data[i + 1] = Math.max(0, Math.min(255, data[i + 1] + noise));
    data[i + 2] = Math.max(0, Math.min(255, data[i + 2] + noise));
  }
  ctx.putImageData(imageData, 0, 0);
}

// 1. Winter Forest - Warm pink/orange sunset through snowy pine trees
function createWinterForest() {
  const canvas = createCanvas(WIDTH, HEIGHT);
  const ctx = canvas.getContext('2d');

  // Sky gradient - warm sunset tones
  const skyGradient = createLinearGradient(ctx, 0, 0, 0, HEIGHT, [
    [0, '#FFB5A0'],
    [0.15, '#FFCDB8'],
    [0.35, '#FFE0D0'],
    [0.5, '#E8D0D8'],
    [0.7, '#D0C0D0'],
    [1, '#C8B8C8']
  ]);
  ctx.fillStyle = skyGradient;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);

  // Distant mountain silhouettes (atmospheric perspective - very light)
  ctx.fillStyle = 'rgba(200, 180, 200, 0.3)';
  ctx.beginPath();
  ctx.moveTo(0, HEIGHT * 0.7);
  for (let x = 0; x <= WIDTH; x += 50) {
    ctx.lineTo(x, HEIGHT * 0.7 - Math.sin(x / 200) * 80 - Math.random() * 20);
  }
  ctx.lineTo(WIDTH, HEIGHT);
  ctx.lineTo(0, HEIGHT);
  ctx.fill();

  // Mid-ground forest (slightly darker)
  ctx.fillStyle = 'rgba(160, 140, 160, 0.4)';
  ctx.beginPath();
  ctx.moveTo(0, HEIGHT * 0.75);
  for (let x = 0; x <= WIDTH; x += 30) {
    const treeHeight = 40 + Math.random() * 60;
    ctx.lineTo(x, HEIGHT * 0.75 - treeHeight);
    ctx.lineTo(x + 15, HEIGHT * 0.75);
  }
  ctx.lineTo(WIDTH, HEIGHT);
  ctx.lineTo(0, HEIGHT);
  ctx.fill();

  // Foreground trees (darker, more detail)
  for (let i = 0; i < 8; i++) {
    const x = i * 260 + Math.random() * 100;
    const baseY = HEIGHT * 0.85 + Math.random() * 50;
    const treeHeight = 200 + Math.random() * 150;

    ctx.fillStyle = `rgba(${80 + i * 5}, ${60 + i * 3}, ${80 + i * 5}, ${0.6 + i * 0.05})`;
    ctx.beginPath();
    ctx.moveTo(x, baseY);
    ctx.lineTo(x + 40, baseY - treeHeight);
    ctx.lineTo(x + 80, baseY);
    ctx.fill();
  }

  // Snow ground with warm light reflection
  const snowGradient = createLinearGradient(ctx, 0, HEIGHT * 0.85, 0, HEIGHT, [
    [0, 'rgba(255, 240, 235, 0.8)'],
    [0.5, 'rgba(255, 235, 225, 0.9)'],
    [1, 'rgba(255, 230, 220, 1)']
  ]);
  ctx.fillStyle = snowGradient;
  ctx.fillRect(0, HEIGHT * 0.85, WIDTH, HEIGHT * 0.15);

  // Warm sun glow
  const sunGlow = createRadialGradient(ctx, WIDTH * 0.3, HEIGHT * 0.2, 0, WIDTH * 0.3, HEIGHT * 0.2, 400, [
    [0, 'rgba(255, 200, 150, 0.4)'],
    [0.5, 'rgba(255, 180, 130, 0.2)'],
    [1, 'rgba(255, 150, 100, 0)']
  ]);
  ctx.fillStyle = sunGlow;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);

  // Soft bokeh (light filtering through trees)
  drawBokeh(ctx, [
    { x: 300, y: 200, radius: 80, color: 'rgb(255, 220, 180)', opacity: 0.15 },
    { x: 600, y: 350, radius: 60, color: 'rgb(255, 200, 160)', opacity: 0.12 },
    { x: 1200, y: 280, radius: 100, color: 'rgb(255, 230, 200)', opacity: 0.1 },
    { x: 1500, y: 400, radius: 70, color: 'rgb(255, 210, 170)', opacity: 0.13 },
    { x: 900, y: 150, radius: 50, color: 'rgb(255, 240, 220)', opacity: 0.18 },
  ]);

  addNoiseTexture(ctx, 0.015);
  return canvas;
}

// 2. Ocean Sunset - Golden hour beach scene
function createOceanSunset() {
  const canvas = createCanvas(WIDTH, HEIGHT);
  const ctx = canvas.getContext('2d');

  // Sky gradient - golden hour
  const skyGradient = createLinearGradient(ctx, 0, 0, 0, HEIGHT * 0.6, [
    [0, '#FF9B6B'],
    [0.2, '#FFB085'],
    [0.4, '#FFCBA4'],
    [0.6, '#E8C4D4'],
    [0.8, '#C5B8D8'],
    [1, '#A8B4D4']
  ]);
  ctx.fillStyle = skyGradient;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);

  // Ocean - darker at bottom, reflecting sky colors
  const oceanGradient = createLinearGradient(ctx, 0, HEIGHT * 0.5, 0, HEIGHT, [
    [0, '#7DA8C4'],
    [0.3, '#6B9AB8'],
    [0.6, '#5A8AA8'],
    [1, '#4A7A98']
  ]);
  ctx.fillStyle = oceanGradient;
  ctx.fillRect(0, HEIGHT * 0.5, WIDTH, HEIGHT * 0.5);

  // Horizon glow
  const horizonGlow = createLinearGradient(ctx, 0, HEIGHT * 0.45, 0, HEIGHT * 0.6, [
    [0, 'rgba(255, 200, 150, 0.6)'],
    [0.5, 'rgba(255, 180, 130, 0.3)'],
    [1, 'rgba(255, 160, 110, 0)']
  ]);
  ctx.fillStyle = horizonGlow;
  ctx.fillRect(0, HEIGHT * 0.45, WIDTH, HEIGHT * 0.15);

  // Sun reflection on water
  const sunReflection = createRadialGradient(ctx, WIDTH * 0.5, HEIGHT * 0.5, 0, WIDTH * 0.5, HEIGHT * 0.5, 600, [
    [0, 'rgba(255, 220, 180, 0.5)'],
    [0.3, 'rgba(255, 200, 150, 0.3)'],
    [0.7, 'rgba(255, 180, 120, 0.1)'],
    [1, 'rgba(255, 160, 100, 0)']
  ]);
  ctx.fillStyle = sunReflection;
  ctx.fillRect(0, HEIGHT * 0.4, WIDTH, HEIGHT * 0.3);

  // Water ripples (subtle horizontal lines)
  for (let y = HEIGHT * 0.55; y < HEIGHT; y += 8) {
    const alpha = 0.05 + (y / HEIGHT) * 0.05;
    ctx.strokeStyle = `rgba(255, 255, 255, ${alpha})`;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, y);
    for (let x = 0; x < WIDTH; x += 20) {
      ctx.lineTo(x, y + Math.sin(x / 50 + y / 30) * 2);
    }
    ctx.stroke();
  }

  // Distant clouds
  const clouds = [
    { x: 200, y: 100, width: 300, height: 60 },
    { x: 800, y: 150, width: 400, height: 80 },
    { x: 1400, y: 80, width: 350, height: 70 },
  ];
  clouds.forEach(cloud => {
    const cloudGrad = createRadialGradient(ctx, cloud.x + cloud.width/2, cloud.y, 0, cloud.x + cloud.width/2, cloud.y, cloud.width/2, [
      [0, 'rgba(255, 230, 210, 0.6)'],
      [0.5, 'rgba(255, 220, 200, 0.3)'],
      [1, 'rgba(255, 210, 190, 0)']
    ]);
    ctx.fillStyle = cloudGrad;
    ctx.beginPath();
    ctx.ellipse(cloud.x + cloud.width/2, cloud.y, cloud.width/2, cloud.height/2, 0, 0, Math.PI * 2);
    ctx.fill();
  });

  // Warm bokeh
  drawBokeh(ctx, [
    { x: WIDTH * 0.5, y: HEIGHT * 0.35, radius: 150, color: 'rgb(255, 200, 150)', opacity: 0.2 },
    { x: 400, y: 300, radius: 60, color: 'rgb(255, 220, 180)', opacity: 0.1 },
    { x: 1500, y: 250, radius: 80, color: 'rgb(255, 210, 170)', opacity: 0.12 },
  ]);

  addNoiseTexture(ctx, 0.012);
  return canvas;
}

// 3. Mountain Mist - Misty layered mountains
function createMountainMist() {
  const canvas = createCanvas(WIDTH, HEIGHT);
  const ctx = canvas.getContext('2d');

  // Sky gradient - soft misty blue
  const skyGradient = createLinearGradient(ctx, 0, 0, 0, HEIGHT, [
    [0, '#C8D8E8'],
    [0.3, '#D0E0EC'],
    [0.6, '#D8E4F0'],
    [1, '#E0E8F0']
  ]);
  ctx.fillStyle = skyGradient;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);

  // Multiple mountain layers with atmospheric perspective
  const mountainLayers = [
    { baseY: 0.45, color: 'rgba(180, 195, 215, 0.4)', heightMod: 0.15 },
    { baseY: 0.52, color: 'rgba(160, 175, 200, 0.5)', heightMod: 0.18 },
    { baseY: 0.58, color: 'rgba(140, 160, 185, 0.6)', heightMod: 0.2 },
    { baseY: 0.65, color: 'rgba(120, 145, 170, 0.7)', heightMod: 0.22 },
    { baseY: 0.75, color: 'rgba(100, 125, 155, 0.8)', heightMod: 0.15 },
  ];

  mountainLayers.forEach((layer, idx) => {
    ctx.fillStyle = layer.color;
    ctx.beginPath();
    ctx.moveTo(0, HEIGHT);

    const seed = idx * 1000;
    for (let x = 0; x <= WIDTH; x += 10) {
      const noise1 = Math.sin((x + seed) / 300) * HEIGHT * layer.heightMod;
      const noise2 = Math.sin((x + seed) / 150) * HEIGHT * layer.heightMod * 0.5;
      const noise3 = Math.sin((x + seed) / 80) * HEIGHT * layer.heightMod * 0.25;
      const y = HEIGHT * layer.baseY - noise1 - noise2 - noise3;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(WIDTH, HEIGHT);
    ctx.fill();
  });

  // Mist layers
  drawAtmosphericLayers(ctx, [
    { y: HEIGHT * 0.5, height: HEIGHT * 0.15, color: 'rgb(220, 230, 240)', opacity: 0.4 },
    { y: HEIGHT * 0.6, height: HEIGHT * 0.2, color: 'rgb(210, 220, 235)', opacity: 0.3 },
    { y: HEIGHT * 0.75, height: HEIGHT * 0.15, color: 'rgb(200, 215, 230)', opacity: 0.35 },
  ]);

  // Subtle light rays
  for (let i = 0; i < 5; i++) {
    const x = WIDTH * 0.3 + i * 200;
    const rayGrad = createLinearGradient(ctx, x, 0, x + 100, HEIGHT * 0.7, [
      [0, 'rgba(255, 255, 255, 0.08)'],
      [0.5, 'rgba(255, 255, 255, 0.03)'],
      [1, 'rgba(255, 255, 255, 0)']
    ]);
    ctx.fillStyle = rayGrad;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x + 150, HEIGHT * 0.7);
    ctx.lineTo(x + 50, HEIGHT * 0.7);
    ctx.fill();
  }

  addNoiseTexture(ctx, 0.02);
  return canvas;
}

// 4. Spring Garden - Cherry blossoms with soft bokeh
function createSpringGarden() {
  const canvas = createCanvas(WIDTH, HEIGHT);
  const ctx = canvas.getContext('2d');

  // Soft gradient background
  const bgGradient = createLinearGradient(ctx, 0, 0, 0, HEIGHT, [
    [0, '#FFF5F8'],
    [0.3, '#F8F0F5'],
    [0.6, '#F0EDF5'],
    [1, '#E8F0E8']
  ]);
  ctx.fillStyle = bgGradient;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);

  // Green foliage background (very soft, out of focus)
  for (let i = 0; i < 30; i++) {
    const x = Math.random() * WIDTH;
    const y = HEIGHT * 0.5 + Math.random() * HEIGHT * 0.5;
    const size = 100 + Math.random() * 200;
    const greenGrad = createRadialGradient(ctx, x, y, 0, x, y, size, [
      [0, 'rgba(180, 220, 180, 0.3)'],
      [0.5, 'rgba(160, 200, 160, 0.15)'],
      [1, 'rgba(140, 180, 140, 0)']
    ]);
    ctx.fillStyle = greenGrad;
    ctx.beginPath();
    ctx.arc(x, y, size, 0, Math.PI * 2);
    ctx.fill();
  }

  // Cherry blossom branches (soft, atmospheric)
  ctx.strokeStyle = 'rgba(120, 90, 80, 0.3)';
  ctx.lineWidth = 3;
  for (let i = 0; i < 5; i++) {
    ctx.beginPath();
    const startX = Math.random() * WIDTH;
    ctx.moveTo(startX, 0);
    let x = startX, y = 0;
    while (y < HEIGHT * 0.6) {
      x += (Math.random() - 0.5) * 100;
      y += 50 + Math.random() * 30;
      ctx.lineTo(x, y);
    }
    ctx.stroke();
  }

  // Cherry blossom petals (various depths)
  const petalColors = [
    'rgba(255, 200, 210, 0.7)',
    'rgba(255, 180, 195, 0.6)',
    'rgba(255, 220, 225, 0.8)',
    'rgba(255, 190, 200, 0.5)',
  ];

  // Background petals (larger, more blurred)
  for (let i = 0; i < 100; i++) {
    const x = Math.random() * WIDTH;
    const y = Math.random() * HEIGHT * 0.7;
    const size = 20 + Math.random() * 40;
    const color = petalColors[Math.floor(Math.random() * petalColors.length)];

    const petalGrad = createRadialGradient(ctx, x, y, 0, x, y, size, [
      [0, color],
      [0.6, color.replace(/[\d.]+\)$/, '0.3)')],
      [1, 'rgba(255, 255, 255, 0)']
    ]);
    ctx.fillStyle = petalGrad;
    ctx.beginPath();
    ctx.arc(x, y, size, 0, Math.PI * 2);
    ctx.fill();
  }

  // Foreground petals (smaller, sharper)
  for (let i = 0; i < 50; i++) {
    const x = Math.random() * WIDTH;
    const y = Math.random() * HEIGHT * 0.5;
    const size = 8 + Math.random() * 15;

    ctx.fillStyle = 'rgba(255, 210, 220, 0.8)';
    ctx.beginPath();
    // Petal shape
    ctx.ellipse(x, y, size, size * 0.6, Math.random() * Math.PI, 0, Math.PI * 2);
    ctx.fill();
  }

  // Soft bokeh highlights
  drawBokeh(ctx, [
    { x: 200, y: 150, radius: 100, color: 'rgb(255, 230, 235)', opacity: 0.25 },
    { x: 600, y: 300, radius: 80, color: 'rgb(255, 220, 230)', opacity: 0.2 },
    { x: 1100, y: 200, radius: 120, color: 'rgb(255, 240, 245)', opacity: 0.18 },
    { x: 1500, y: 350, radius: 90, color: 'rgb(255, 225, 235)', opacity: 0.22 },
    { x: 900, y: 100, radius: 70, color: 'rgb(255, 235, 240)', opacity: 0.3 },
  ]);

  addNoiseTexture(ctx, 0.01);
  return canvas;
}

// 5. Night Sky - Starry night with Milky Way
function createNightSky() {
  const canvas = createCanvas(WIDTH, HEIGHT);
  const ctx = canvas.getContext('2d');

  // Deep night sky gradient
  const skyGradient = createLinearGradient(ctx, 0, 0, 0, HEIGHT, [
    [0, '#0a0a1a'],
    [0.3, '#12122a'],
    [0.5, '#1a1a3a'],
    [0.7, '#222248'],
    [1, '#2a2a55']
  ]);
  ctx.fillStyle = skyGradient;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);

  // Milky Way band
  const milkyWayGrad = createLinearGradient(ctx, WIDTH * 0.2, 0, WIDTH * 0.8, HEIGHT, [
    [0, 'rgba(100, 80, 120, 0)'],
    [0.3, 'rgba(120, 100, 150, 0.15)'],
    [0.5, 'rgba(140, 120, 170, 0.2)'],
    [0.7, 'rgba(120, 100, 150, 0.15)'],
    [1, 'rgba(100, 80, 120, 0)']
  ]);
  ctx.fillStyle = milkyWayGrad;
  ctx.save();
  ctx.translate(WIDTH / 2, HEIGHT / 2);
  ctx.rotate(-0.3);
  ctx.fillRect(-WIDTH, -HEIGHT * 0.3, WIDTH * 2, HEIGHT * 0.6);
  ctx.restore();

  // Stars - multiple layers for depth
  // Distant stars (small, dim)
  for (let i = 0; i < 500; i++) {
    const x = Math.random() * WIDTH;
    const y = Math.random() * HEIGHT;
    const size = 0.5 + Math.random() * 1;
    const brightness = 0.3 + Math.random() * 0.4;

    ctx.fillStyle = `rgba(255, 255, 255, ${brightness})`;
    ctx.beginPath();
    ctx.arc(x, y, size, 0, Math.PI * 2);
    ctx.fill();
  }

  // Mid-range stars
  for (let i = 0; i < 150; i++) {
    const x = Math.random() * WIDTH;
    const y = Math.random() * HEIGHT;
    const size = 1 + Math.random() * 1.5;
    const brightness = 0.5 + Math.random() * 0.5;

    const starGrad = createRadialGradient(ctx, x, y, 0, x, y, size * 2, [
      [0, `rgba(255, 255, 255, ${brightness})`],
      [0.5, `rgba(255, 255, 255, ${brightness * 0.3})`],
      [1, 'rgba(255, 255, 255, 0)']
    ]);
    ctx.fillStyle = starGrad;
    ctx.beginPath();
    ctx.arc(x, y, size * 2, 0, Math.PI * 2);
    ctx.fill();
  }

  // Bright stars with glow
  const brightStars = [
    { x: 300, y: 200, size: 3, color: 'rgb(200, 220, 255)' },
    { x: 800, y: 150, size: 4, color: 'rgb(255, 240, 220)' },
    { x: 1400, y: 300, size: 3.5, color: 'rgb(220, 230, 255)' },
    { x: 600, y: 400, size: 2.5, color: 'rgb(255, 220, 200)' },
    { x: 1100, y: 250, size: 3, color: 'rgb(230, 240, 255)' },
  ];

  brightStars.forEach(star => {
    // Glow
    const glowGrad = createRadialGradient(ctx, star.x, star.y, 0, star.x, star.y, star.size * 15, [
      [0, star.color.replace('rgb', 'rgba').replace(')', ', 0.3)')],
      [0.3, star.color.replace('rgb', 'rgba').replace(')', ', 0.1)')],
      [1, 'rgba(255, 255, 255, 0)']
    ]);
    ctx.fillStyle = glowGrad;
    ctx.beginPath();
    ctx.arc(star.x, star.y, star.size * 15, 0, Math.PI * 2);
    ctx.fill();

    // Star core
    ctx.fillStyle = 'white';
    ctx.beginPath();
    ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2);
    ctx.fill();
  });

  // Subtle aurora glow at horizon
  const auroraGrad = createLinearGradient(ctx, 0, HEIGHT * 0.7, 0, HEIGHT, [
    [0, 'rgba(80, 200, 150, 0)'],
    [0.3, 'rgba(80, 200, 150, 0.08)'],
    [0.6, 'rgba(100, 180, 200, 0.12)'],
    [1, 'rgba(80, 150, 180, 0.15)']
  ]);
  ctx.fillStyle = auroraGrad;
  ctx.fillRect(0, HEIGHT * 0.7, WIDTH, HEIGHT * 0.3);

  // Horizon silhouette (trees/mountains)
  ctx.fillStyle = 'rgba(10, 10, 20, 0.9)';
  ctx.beginPath();
  ctx.moveTo(0, HEIGHT);
  for (let x = 0; x <= WIDTH; x += 30) {
    const treeHeight = 30 + Math.random() * 50;
    ctx.lineTo(x, HEIGHT - treeHeight);
    ctx.lineTo(x + 15, HEIGHT - treeHeight - 20);
    ctx.lineTo(x + 30, HEIGHT - treeHeight);
  }
  ctx.lineTo(WIDTH, HEIGHT);
  ctx.fill();

  addNoiseTexture(ctx, 0.025);
  return canvas;
}

// Generate and save all backdrops
async function generateAll() {
  console.log('🎨 Generating Atmospheric Reverie backdrops...\n');

  const backdrops = [
    { name: 'winter-forest', generator: createWinterForest },
    { name: 'ocean-sunset', generator: createOceanSunset },
    { name: 'mountain-mist', generator: createMountainMist },
    { name: 'spring-garden', generator: createSpringGarden },
    { name: 'night-sky', generator: createNightSky },
  ];

  for (const { name, generator } of backdrops) {
    console.log(`  Creating ${name}...`);
    const canvas = generator();
    const buffer = canvas.toBuffer('image/png');
    const filePath = path.join(outputDir, `${name}.png`);
    fs.writeFileSync(filePath, buffer);
    console.log(`  ✓ Saved: ${filePath}`);
  }

  console.log('\n✨ All backdrops generated successfully!');
}

generateAll().catch(console.error);
