## Project 
Smart Campus room availability checker; fictional data only (no real rooms or bookings). 
## Constraints 
Preserve AC1–AC6: 
- AC1: Accept a candidate interval only when 0 ≤ start < end ≤ 1440
and start is after the supplied current time.
- AC2: Reject a booking longer than 120 minutes.
- AC3: Reject the request when the selected room is blocked.
- AC4: Reject any interval that overlaps an existing booking;
touching endpoints are allowed.
- AC5: Show a clear Available / Unavailable decision without
changing the existing booking data.
- AC6: The page remains usable at desktop and narrow/mobile width and gives understandable validation feedback;.
No backend, login or booking creation. 
No secrets, API keys or credentials in the repo. 
No external deployments or third-party services. 
## Engineering rules 
Prefer pure functions and minimal changes; use at most 2 justified patterns. Do not mutate booking fixtures; keep responsive UI feedback. 
## Verification 
Run existing tests before proposing acceptance, and add focused regression tests. Report changed files, rationale and test evidence