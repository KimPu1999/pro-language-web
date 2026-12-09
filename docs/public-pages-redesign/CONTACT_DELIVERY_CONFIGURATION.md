# Contact delivery configuration

The supported public delivery mechanism is:

```env
NEXT_PUBLIC_CONTACT_EMAIL=verified-address@example.com
```

This value is intentionally public because it is rendered as a `mailto:` link. The browser opens the visitor's configured email application; the site does not claim that a message was sent and does not store the form.

If the variable is absent, the page remains usable as an unavailable-state explanation. Do not place private provider credentials in a `NEXT_PUBLIC_*` variable.
