# Shoji Reservoir UI

**A three-control instrument kit on translucent paper.** Allocate a fixed simulated water balance, estimate rain collection, and inspect a threshold latch. Each component is independently usable and contains only original SVG/CSS with no runtime dependencies.

[Live gallery](https://brajesh31-dev.github.io/shoji-reservoir-ui/) · [Architecture](docs/ARCHITECTURE.md) · [Accessibility](ACCESSIBILITY.md) · [Release guide](RELEASE.md)

## Contents

- [Controls](#controls)
- [Quickstart](#quickstart)
- [Install from GitHub Packages](#install-from-github-packages)
- [Interaction and accessibility](docs/INTERACTION.md)
- [Artwork notice](NOTICE)

## Controls

| Control | Element | Function |
| --- | --- | --- |
| [Reserve Divider](reserve-divider/README.md) | `<shoji-reserve-divider>` | Conserve 100 liters across two compartments while honoring independent minimum reserves. |
| [Rain Yield](rain-yield/README.md) | `<shoji-rain-yield>` | Estimate a captured volume from rainfall, area, and efficiency. |
| [Overflow Memory](overflow-memory/README.md) | `<shoji-overflow-memory>` | Adjust a simulated alarm with separate trigger and clear thresholds. |

![Three actual Chromium stages showing the valve leading a conserved water transfer](docs/visuals/reservoir-study.png)

## Quickstart

Serve the source with `python3 -m http.server 8000 --bind 127.0.0.1`. Open the gallery or `/reserve-divider/`. Drag the divider or use the labeled native range to make the same constrained change.

~~~html
<script type="module" src="./reserve-divider/reserve-divider.js"></script>
<shoji-reserve-divider value="56" min-left="25" min-right="18"></shoji-reserve-divider>
~~~

[Interaction and accessibility](docs/INTERACTION.md) · [Local verification](docs/VERIFICATION.md)

This is a UI simulator, not real equipment control, measurement, or safety guidance. For a local independent archive run `npm pack ./reserve-divider --ignore-scripts`.

## Install from GitHub Packages

Authenticate the `@brajesh31-dev` scope for GitHub Packages and choose an independent browser control:

~~~sh
npm install @brajesh31-dev/shoji-reservoir-ui-reserve-divider
npm install @brajesh31-dev/shoji-reservoir-ui-rain-yield
npm install @brajesh31-dev/shoji-reservoir-ui-overflow-memory
~~~

The optional `@brajesh31-dev/shoji-reservoir-ui` umbrella registers all three. Import the browser modules on the client. Public npm is separate. Original artwork and code © 2026 Brajesh Kumar, [MIT](LICENSE).
