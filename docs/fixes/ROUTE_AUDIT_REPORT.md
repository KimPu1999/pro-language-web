# Route audit report

| Measure | Result |
|---|---:|
| Published courses | 50 |
| Published lessons | 7,598 |
| All discovered route records | 17,514 |
| HTTP routes tested | 7,709 |
| HTTP routes passed | 7,709 |
| Failed valid routes | 0 |
| Invalid URL checks returning 404 | 4/4 |
| Production static pages generated | 7,781 |

The machine-readable evidence is [`route-audit.json`](route-audit.json). The HTTP audit checks every course and lesson route, all intended static/admin routes, and representative exercise, quiz, and project routes. Invalid course, lesson, project, and arbitrary URLs correctly return 404.
