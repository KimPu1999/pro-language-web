# Theme, locale, and typography verification

Playwright verified:

- explicit dark mode resolves to `data-theme="dark"`;
- system mode resolves to dark under an emulated dark system preference and persists as `cm_theme=system`;
- Myanmar locale updates `html[lang]` to `my`, then returns to `en` after the preference change;
- `cm_font_size=18px` is applied to `--font-size-body`;
- light mode is used for the main responsive matrix and screenshots.

