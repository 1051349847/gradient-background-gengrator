# Gradient Background Generator

A powerful Next.js application for creating stunning SVG gradient backgrounds with real-time preview and customizable color palettes.

## Features

- **Real-time Preview**: See your gradient backgrounds update instantly as you modify colors
- **Interactive Color Wheel**: Select two colors simultaneously on an intuitive color wheel interface
- **Dual Selection Modes**:
  - **Free Mode**: Choose any two colors freely on the color wheel
  - **Recommended Mode**: Select one color, and the system will recommend the best matching color combinations using advanced color harmony algorithms
- **Multiple Color Harmonies**: Support for complementary, analogous, triadic, split-complementary, and tetradic color schemes
- **Custom Color Palettes**: Add up to 8 colors to create unique gradients
- **Preset Templates**: Choose from professionally designed color combinations
- **API Integration**: Generate gradients programmatically via REST API
- **SVG Export**: Download your creations as high-quality SVG files
- **Responsive Design**: Works seamlessly on desktop and mobile devices

## Color Recommendation Algorithm

The color recommendation system uses a comprehensive scoring mechanism that evaluates:

1. **Hue Difference**: Optimal hue spacing for different color harmony types
2. **Lightness Contrast**: Ensuring good visibility between colors (20-60% difference)
3. **Saturation Balance**: Keeping saturation within a pleasing range (30-80%)
4. **Saturation Consistency**: Maintaining similar saturation levels for harmony

The algorithm intelligently selects the best color harmony based on the input color's characteristics, ensuring visually appealing and harmonious color combinations.

## Getting Started

Read the documentation at https://opennext.js.org/cloudflare.

## Develop

Run the Next.js development server:

```bash
npm run dev
# or similar package manager command
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## How to Use the Color Picker

### Free Selection Mode
1. Click on "自由选择" (Free Selection)
2. Drag the markers on the color wheel to select your desired colors
3. Alternatively, use the color picker inputs or enter hex codes directly
4. Watch the real-time preview update as you make changes

### Recommended Selection Mode
1. Click on "推荐选择" (Recommended Selection)
2. Select your primary color by clicking on the color wheel or using the color picker
3. The system will automatically recommend the best matching color
4. Choose from different color harmony options:
   - **互补色 (Complementary)**: High contrast colors opposite on the wheel
   - **类似色 (Analogous)**: Harmonious colors adjacent on the wheel
   - **三角色 (Triadic)**: Three colors equally spaced on the wheel
   - **分裂互补色 (Split Complementary)**: Complementary color plus its neighbors
   - **四角色 (Tetradic)**: Two pairs of complementary colors

## Running Tests

To test the color utilities:

1. Install dependencies (if not already installed):
```bash
npm install
```

2. Build the project to ensure everything compiles:
```bash
npm run build
```

3. Run the development server to see the UI in action:
```bash
npm run dev
```

The test file `src/lib/colorUtils.test.ts` contains comprehensive tests for all color conversion and recommendation functions.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

## Preview

Preview the application locally on the Cloudflare runtime:

```bash
npm run preview
# or similar package manager command
```

## Deploy

Deploy the application to Cloudflare:

```bash
npm run deploy
# or similar package manager command
```

## Custom Domain

The deployed application is available at:

**gbg.nuclearrockstone.xyz**

Configure your DNS and Cloudflare settings accordingly (add the appropriate CNAME/A records and route the domain to your Cloudflare deployment).

## API Usage

Generate gradients programmatically using the REST API:

```
GET https://gbg.nuclearrockstone.xyz/api?colors=hex_FF0000&colors=hex_00FF00&width=800&height=600
```

### Parameters:
- `colors`: Hex colors with `hex_` prefix (e.g., `hex_FF0000` for red)
- `width`: Image width in pixels (100-2000)
- `height`: Image height in pixels (100-2000)

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!
