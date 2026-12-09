# Overflow report

Document-level check: `document.documentElement.scrollWidth <= clientWidth + 1` for every measured route and viewport. Result: **135/135 PASS**.

Intentional internal overflow remains owned by its component: technology navigation, course catalog tables, lesson/code blocks, simulator tables, and source viewers use local horizontal or two-axis scrolling. The audit exempts descendants of those explicit scrollers and does not use global overflow clipping as a fix.

