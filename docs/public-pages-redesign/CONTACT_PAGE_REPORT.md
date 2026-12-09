# Contact page report

`/contact` is a responsive two-column page that stacks on smaller screens. It includes the requested inquiry categories, required name/email/subject/message fields, email validation, a 20–5000 character message limit, and a sensitive-data warning.

Delivery is honest:

- With `NEXT_PUBLIC_CONTACT_EMAIL`, the button opens a user-controlled `mailto:` draft.
- Without that variable, submission shows an unavailable message and sends/stores nothing.
- Course and lesson issue links prefill public context for user review; private notes, progress, and source code are not transmitted.
