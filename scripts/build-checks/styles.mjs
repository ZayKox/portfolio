const requiredThemeTokens = [
  "bg",
  "surface",
  "surface-subtle",
  "surface-strong",
  "text",
  "text-muted",
  "border",
  "primary",
  "primary-hover",
  "primary-contrast",
  "accent",
  "accent-hover",
  "accent-soft",
  "accent-contrast",
  "accent-on-primary",
  "info",
  "danger",
  "selection",
  "shadow",
  "grid-line",
  "header-bg",
];
const requiredSharedTokens = [
  "font-display",
  "font-editorial",
  "font-body",
  "font-mono",
  "display",
  "h1",
  "h2",
  "h3",
  "body-large",
  "radius-control",
  "radius-card",
  "container",
  "gutter",
  "duration-fast",
  "duration-base",
  "duration-reveal",
  "ease-out",
];

const declaration = (block, name) =>
  block?.match(new RegExp(`--${name}:([^;}]+)`, "i"))?.[1].trim();

function contrastRatio(foreground, background) {
  const luminance = (hex) => {
    const normalized =
      hex.length === 4
        ? `#${hex
            .slice(1)
            .split("")
            .map((character) => character.repeat(2))
            .join("")}`
        : hex;
    const channels = normalized
      .slice(1)
      .match(/../g)
      .map((channel) => Number.parseInt(channel, 16) / 255)
      .map((channel) =>
        channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4,
      );
    return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
  };

  const foregroundLuminance = luminance(foreground);
  const backgroundLuminance = luminance(background);
  return (
    (Math.max(foregroundLuminance, backgroundLuminance) + 0.05) /
    (Math.min(foregroundLuminance, backgroundLuminance) + 0.05)
  );
}

export function validateBundledStyles(bundledCss, errors) {
  if (/@font-face\b/i.test(bundledCss)) {
    errors.push("bundled CSS: embedded fonts conflict with the system-only policy");
  }
  for (const accessibilityRule of [":focus-visible", "prefers-reduced-motion", "data-theme=dark"]) {
    if (!bundledCss.includes(accessibilityRule)) {
      errors.push(`bundled CSS: missing ${accessibilityRule}`);
    }
  }

  const lightThemeBlock = bundledCss.match(/:root\{(--bg:[^}]*)\}/)?.[1];
  const darkThemeBlock = bundledCss.match(/:root\[data-theme=dark\]\{([^}]*)\}/)?.[1];
  const systemDarkThemeBlock = bundledCss.match(/:root:not\(\[data-theme\]\)\{([^}]*)\}/)?.[1];

  const themeBlocks = [
    ["light", lightThemeBlock],
    ["dark", darkThemeBlock],
  ];
  for (const [theme, block] of themeBlocks) {
    if (!block) {
      errors.push(`bundled CSS: missing ${theme} theme tokens`);
      continue;
    }
    for (const token of requiredThemeTokens) {
      if (!declaration(block, token)) {
        errors.push(`bundled CSS: missing ${theme} --${token} token`);
      }
    }
    const color = (name) => declaration(block, name)?.match(/^#[0-9a-f]{3,6}$/i)?.[0];
    for (const [foregroundName, backgroundName] of [
      ["text", "bg"],
      ["text-muted", "bg"],
      ["primary-contrast", "primary"],
      ["accent-on-primary", "primary"],
      ["accent", "bg"],
      ["accent-contrast", "accent"],
    ]) {
      const foreground = color(foregroundName);
      const background = color(backgroundName);
      if (!foreground || !background) {
        errors.push(`bundled CSS: missing ${theme} ${foregroundName}/${backgroundName} colors`);
        continue;
      }
      const ratio = contrastRatio(foreground, background);
      if (ratio < 4.5) {
        errors.push(
          `bundled CSS: ${theme} ${foregroundName}/${backgroundName} contrast is ${ratio.toFixed(2)}:1`,
        );
      }
    }
  }

  for (const token of requiredSharedTokens) {
    if (!declaration(lightThemeBlock, token)) {
      errors.push(`bundled CSS: missing shared --${token} token`);
    }
  }

  if (!systemDarkThemeBlock) {
    errors.push("bundled CSS: missing system dark theme tokens");
  } else {
    for (const token of requiredThemeTokens) {
      const explicitValue = declaration(darkThemeBlock, token);
      const systemValue = declaration(systemDarkThemeBlock, token);
      if (!systemValue) {
        errors.push(`bundled CSS: missing system dark --${token} token`);
      } else if (explicitValue && systemValue !== explicitValue) {
        errors.push(`bundled CSS: system dark --${token} differs from explicit dark theme`);
      }
    }
  }
}

export function validateDocumentedTokens(sourceCss, designSystem, errors) {
  const sourceLightThemeBlock = sourceCss.match(/^:root\s*\{([^}]*)\}/m)?.[1];
  const sourceDarkThemeBlock = sourceCss.match(/:root\[data-theme="dark"\]\s*\{([^}]*)\}/)?.[1];
  const rows = designSystem.split("\n");
  for (const token of requiredThemeTokens) {
    const row = rows.find((line) => line.trimStart().startsWith(`| \`--${token}\``));
    if (!row) {
      errors.push(`design system: missing --${token} color row`);
      continue;
    }
    for (const [theme, block] of [
      ["light", sourceLightThemeBlock],
      ["dark", sourceDarkThemeBlock],
    ]) {
      const value = declaration(block, token);
      if (!value || !row.includes(`\`${value}\``)) {
        errors.push(`design system: --${token} ${theme} value differs from source CSS`);
      }
    }
  }
  for (const token of requiredSharedTokens) {
    if (!designSystem.includes(`\`--${token}\``))
      errors.push(`design system: missing shared --${token} reference`);
  }
  // Compare every documented scalar/layout token, not only its presence.
  for (const row of rows) {
    const match = row.match(/^\|\s*`--([a-z0-9-]+)`\s*\|\s*`([^`]+)`/);
    if (!match || requiredThemeTokens.includes(match[1])) continue;
    const actual = declaration(sourceLightThemeBlock, match[1]);
    if (actual?.replace(/\s+/g, "") !== match[2].replace(/\s+/g, "")) {
      errors.push(`design system: --${match[1]} documented value differs from source CSS`);
    }
  }
}
