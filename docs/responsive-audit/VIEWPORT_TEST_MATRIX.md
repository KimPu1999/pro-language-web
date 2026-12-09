# Viewport test matrix

| Widths | Height used | Routes | Result |
| --- | ---: | ---: | --- |
| 320, 360, 375, 390, 414, 430 | 844 | 9 | PASS |
| 640, 768, 820, 1024, 1280, 1366, 1440, 1536, 1920 | 900 | 9 | PASS |

The short-height menu case was additionally tested at 390×560. Portrait/landscape behavior is represented by narrow/tall and wide/short viewport combinations; the route matrix itself uses the widths above. The exact generated records are in `responsive-results.json`.

