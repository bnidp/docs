# Diagrams

Each diagram is one JSON file. [Archify](https://github.com/tt-a1i/archify) (Apache-2.0) decides where everything goes,
and `restyle.mjs` gives the result our colours and font. Do not edit the SVG files by hand.

| Source | Used in |
|---|---|
| `overview.architecture.json` | [README](../README.md) |
| `request.architecture.json` | [Getting started](../getting-started.md) |
| `delivery.architecture.json` | [From commit to production](../delivery.md) |
| `traffic.architecture.json` | [Networking](../networking.md) |
| `monitoring.architecture.json` | [Monitoring](../monitoring.md) |

To make them again you need Node.js 18 or newer:

```sh
git clone --depth 1 --branch v3.5.0 https://github.com/tt-a1i/archify /tmp/archify
diagrams/make.sh /tmp/archify
```

This writes a light and a dark SVG for each source. Look at both in a browser at a width of 830 pixels, which is what
GitHub shows. When a diagram changes, change its alt text in the page too.

The SVG files contain no fonts, icons or code of Archify.
