# Amnesia Day Planner

Under India's DPDP Rules 2025, large e-commerce, social media and gaming platforms must erase certain data of users who stay away for three years. Users already dormant when the Rules began share one clock start. This tool turns a list of last-contact dates into a warning and erasure schedule.

## Use it
Open `index.html` in a browser and press **Load sample**, or load your own CSV:

    user_id,last_contact,legal_hold
    U001,2022-03-14,no

No install, no server, no tracking. Files are processed in your browser.

## Who it is for
Product, CRM, data and privacy teams sizing the erasure wave before it arrives.

## How dates are worked out
- Clock start: the later of last contact and "commencement of the Rules".
- Erasure: clock start plus 3 years (29 February becomes 28 February).
- Warning: 3 days before erasure, so that at least 48 hours remain.
- "Commencement" can be read as 13 November 2025 or 13 May 2027. You choose.

## Limits
- Not legal advice. Check Rule 8 and the Third Schedule in the official Gazette.
- `last_contact` must mean the user approaching you or using a right, not a message you sent.
- `legal_hold` only flags rows for review; it does not decide what another law requires.
- Account access data and certain virtual tokens are excluded from erasure. This tool plans dates and deletes nothing.

## Test
    node --test

## Licence
MIT. Built with help from Claude.
