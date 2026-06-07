const sharp = require("sharp");
const fs = require("fs").promises;
const path = require("path");

// Configuration for images to optimize
const imagesToOptimize = [
  {
    input: "static/med/crump-bg.avif",
    output: "static/med/crump-bg.avif",
    maxWidth: 1920,
    maxHeight: 1920,
    quality: 80,
  },
  {
    input: "static/med/ddakji-yellow.avif",
    output: "static/med/ddakji-yellow.avif",
    maxWidth: 200,
    maxHeight: 100,
    quality: 85,
  },
  {
    input: "static/med/ddakji-blue.avif",
    output: "static/med/ddakji-blue.avif",
    maxWidth: 200,
    maxHeight: 100,
    quality: 85,
  },
];

async function optimizeImage(config) {
  try {
    const { input, output, maxWidth, maxHeight, quality } = config;

    console.log(`Optimizing ${input}...`);

    // Get image metadata
    const metadata = await sharp(input).metadata();
    console.log(
      `  Original: ${metadata.width}x${metadata.height}, ${Math.round(
        metadata.size / 1024
      )} KB`
    );

    // Skip if already optimized
    if (metadata.width <= maxWidth && metadata.height <= maxHeight) {
      console.log(`  Already optimized, skipping.`);
      return;
    }

    // Optimize and resize
    await sharp(input)
      .resize(maxWidth, maxHeight, {
        fit: "inside",
        withoutEnlargement: true,
      })
      .avif({ quality })
      .toFile(output + ".tmp");

    // Get new file stats
    const stats = await fs.stat(output + ".tmp");
    const newSizeKB = Math.round(stats.size / 1024);
    const savedKB = Math.round(metadata.size / 1024) - newSizeKB;

    console.log(`  Optimized: ${newSizeKB} KB (saved ${savedKB} KB)`);

    // Replace original
    await fs.rename(output + ".tmp", output);
  } catch (error) {
    console.error(`Error optimizing ${config.input}:`, error.message);
  }
}

async function main() {
  console.log("Starting image optimization...\n");

  for (const config of imagesToOptimize) {
    await optimizeImage(config);
  }

  console.log("\n✓ Image optimization complete!");
}

main();
