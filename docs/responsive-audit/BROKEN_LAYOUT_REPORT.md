# Broken layout report

Resolved findings from the measured baseline:

- The public mobile header rendered theme and language controls beside the menu, placing controls outside 320–390px viewports.
- The mobile pathname effect could close the menu immediately after hydration.
- Global horizontal clipping hid layout defects and prevented reliable offender detection.
- About-page decorative glow geometry extended outside the hero without being explicitly identified as decorative.

No visible layout failures remain in the verified public matrix.

