# Token System --- Meal and Coupon Generation Notes

This document records the decisions, code changes, and reasons discussed
across the recent Token-System work, from meal-time calculation through
coupon generation.

## 1. Meal schedule and `/home`

The meal schedule is represented as minutes after midnight:

  Meal                 Start            End
  ----------- -------------- --------------
  Breakfast      08:00 (480)    10:00 (600)
  Lunch          12:30 (750)    15:30 (930)
  Snacks        17:30 (1050)   19:00 (1140)
  Dinner        20:00 (1200)   21:30 (1290)

The interval check is start-inclusive and end-exclusive:

``` js
currentTime >= meal.start && currentTime < meal.end
```

This means a meal is active exactly at its start time, but not at its
end time.

### `/home` responsibilities

`/home` should return: - Current date - Current time - Current meal, if
one is active - Next meal

The frontend should display this information. It must not decide which
meal a student is eligible to receive a coupon for. The backend remains
the source of truth.

### Shared meal utility

Both `/home` and `/generate` need the current meal. Duplicating the
schedule and calculation in both services would create two places to
maintain and could cause inconsistent results.

The shared utility was therefore separated into:

``` text
services/
  utils/
    getMeal.js
  home.js
  generate.js
```

`getMeal()` returns:

``` js
{ currentMeal, nextMeal }
```

The utility should calculate the current time itself. An early draft
used `currentTime` without defining it inside `getMeal()`; this was
corrected by calculating it from `new Date()` inside the function.

The utility should be called once per request, not once at server
startup. Otherwise its result would become stale as time passes.

### Important timezone note

`Date#getHours()` uses the server machine's local timezone.
`Asia/Kolkata` should be used explicitly for both meal calculations and
the date returned by `/home`. Formatting the date in IST while
calculating meal time in the server's local timezone can produce
inconsistent results when the server is hosted elsewhere.

The simple `getHours()` implementation is acceptable for local
development only if the machine is configured to IST. Before deployment,
make the utility explicitly calculate hour and minute in `Asia/Kolkata`.

### Next meal after dinner

This expression wraps to breakfast if all today's meals have ended:

``` js
const nextMeal = meals.find(
  (meal) => meal.start > currentTime
) || meals[0];
```

When no meal is active, `currentMeal` should be `null`, not `undefined`,
so the API response is predictable.

## 2. Why `/generate` reuses `getMeal()`

`/generate` also needs to determine the active meal, but it should not
duplicate the schedule.

Its responsibilities are narrower: 1. Determine the current meal using
`getMeal()`. 2. Reject the request if no meal is active. 3. Identify the
student from the authenticated request. 4. Check/create that student's
coupon for the current meal and date. 5. Return the coupon token.

The student must not send a meal name, date, or time and have the
backend trust it for eligibility. Those values are determined by the
server.

## 3. Coupon table and schema

The current agreed Prisma schema is:

``` prisma
model coupons {
  id         Int      @id @default(autoincrement())
  date       DateTime @db.Date
  urn        String
  meal       String
  token_hash String   @unique
  status     String   @default("unused")

  @@unique([urn, meal, date])
}
```

No schema change was requested for the current implementation.

### What a coupon row represents

One row represents one student's coupon for one meal on one date.

For example:

  urn          meal        date         token_hash             status
  ------------ ----------- ------------ ---------------------- --------
  1234567890   breakfast   2026-12-06   hash of secret token   unused

The compound unique constraint:

``` prisma
@@unique([urn, meal, date])
```

prevents more than one row for the same student, meal, and date.

Prisma generates the compound unique selector:

``` js
urn_meal_date
```

So a lookup can use:

``` js
const existingCoupon = await prisma.coupons.findUnique({
  where: {
    urn_meal_date: {
      urn,
      meal: currentMeal.name,
      date
    }
  }
});
```

### Why `date` is stored

The same student can receive breakfast coupons on different dates. The
date distinguishes today's breakfast from yesterday's breakfast.

The date column uses PostgreSQL `DATE` through Prisma's `@db.Date`. The
example implementation constructs a UTC-midnight `Date` from the IST
calendar date so the intended calendar day is stored. Keep the date
construction consistent in both coupon creation and lookup.

### Why `session_id` was discussed

A more normalized future schema could have a `meal_sessions` table: each
breakfast/lunch/snacks/dinner occurrence on a particular date would be
one session row, and coupons would reference its ID. That makes
historical sessions and schedule changes easier to manage.

For the current stage, the simpler `(urn, meal, date)` constraint avoids
introducing a sessions table. The current schema therefore does not need
`session_id`.

## 4. JWT versus coupon token

These are different tokens with different jobs.

  -----------------------------------------------------------------------
  Token                   What it proves          Used by
  ----------------------- ----------------------- -----------------------
  Student JWT             The identity of the     Student API requests
                          logged-in student       

  Coupon token            Possession of a         QR scanner redemption
                          particular coupon       

  Scanner credentials/JWT Identity of the trusted Scanner API requests
                          scanning device         
  -----------------------------------------------------------------------

The coupon token is **not** another JWT. It is a cryptographically
random secret generated for one coupon.

Generate it with Node's built-in `crypto` module:

``` js
const crypto = require("crypto");

const couponToken = crypto.randomBytes(32).toString("hex");
```

This creates 32 random bytes, represented as a 64-character hexadecimal
string.

## 5. Why hash the coupon token?

The original token is a bearer secret: anyone who obtains it can attempt
to redeem that coupon.

Therefore: - Send the original token to the student so it can be encoded
in the QR. - Store only its SHA-256 hash in PostgreSQL. - When the
scanner submits the original token, hash it again and look up the
matching stored hash.

``` js
const tokenHash = crypto
  .createHash("sha256")
  .update(couponToken)
  .digest("hex");
```

SHA-256 is suitable here because the coupon token is already
high-entropy random data. This is not how passwords should be stored;
passwords need a slow password-hashing function such as bcrypt.

If the database is exposed, the attacker sees hashes rather than
immediately usable coupon tokens.

## 6. Who generates the QR image?

The backend does not have to generate the QR image.

The chosen approach is: 1. Backend generates the random coupon token. 2.
Backend hashes and stores the hash. 3. Backend returns the original
token string in its JSON response. 4. Frontend converts that string into
a QR image using a QR library. 5. Scanner reads the QR and sends the
original token to the backend.

The backend's `qrcode` package is therefore unnecessary if QR image
generation is done by the frontend.

Example response shape:

``` json
{
  "message": "QR generated",
  "couponToken": "the-original-random-token"
}
```

Do not return `token_hash` to the frontend.

## 7. `/generate` database flow

The implementation discussed follows this logic:

1.  Call `getMeal()` once and get `currentMeal` and `nextMeal`.
2.  If `currentMeal` is `null`, return an error and `nextMeal`.
3.  Read the student's URN from the authenticated request,
    e.g. `req.user.urn`.
4.  Determine today's date in `Asia/Kolkata`.
5.  Look up the coupon using the compound unique key
    `(urn, meal, date)`.
6.  If it exists and `status` is `used`, reject the request.
7.  Otherwise generate a new random coupon token and its SHA-256 hash.
8.  If an unused coupon exists, update its `token_hash`; otherwise
    create a coupon row.
9.  Return the original `couponToken` to the frontend.

The update behavior means requesting a replacement QR invalidates the
previous QR: only the newest token hash remains stored.

### Why the handler must be `async`

Prisma database calls return promises. The handler must be declared
`async` so it can use `await` for `findUnique()`, `create()`, and
`update()`.

The `try/catch` block catches database or other runtime errors and
returns a server error rather than leaving the request unhandled.

### Authentication field check

The service example uses:

``` js
const urn = req.user.urn;
```

This must match what the authentication middleware actually attaches. If
the middleware attaches the JWT payload directly and the URN is in
`req.user.sub`, use `req.user.sub` instead.

Express does not populate `req.user` automatically; the authentication
middleware adds it after verifying the JWT.

## 8. Corrections made to earlier drafts

-   `currentTime` was initially referenced inside `getMeal()` without
    being declared there. It must be calculated inside that utility.
-   `modules.export` was a typo; CommonJS uses `module.exports`.
-   `/home` initially called `getMeal()` twice. It should call it once
    and destructure both results.
-   `getMeal()` should return `currentMeal: null` when no meal is
    active.
-   `nextMeal` should wrap to the first meal after the final meal of the
    day.
-   The coupon schema initially had a mismatch: it declared `urn` but
    the unique constraint used `student_urn`. The agreed schema
    consistently uses `urn`.
-   The `qrcode` import and `qrcode.toDataURL()` call were removed from
    the backend plan because the frontend will create the QR image.
-   The generation handler needs `async` because Prisma operations are
    asynchronous.
-   Creating a token without storing its hash would make it impossible
    for the scanner endpoint to validate it. The hash must be persisted
    before returning the original token.

## 9. What is not finished yet

The current generation flow is a starting implementation, not a complete
production-safe coupon system.

Next work: 1. Implement and migrate the `coupons` model. 2. Test the
compound unique lookup, create, and update operations. 3. Ensure the
authenticated URN field matches `req.user`. 4. Make issuance race-safe
so simultaneous requests cannot create conflicting coupons or overwrite
each other's tokens unexpectedly. 5. Implement the scanner
authentication mechanism. 6. Implement `POST /coupons/redeem`: hash the
submitted token, find the coupon, validate its date and active meal, and
reject already-used coupons. 7. Make redemption atomic (for example,
with a conditional database update/transaction) so two scanners cannot
successfully redeem the same coupon. 8. Add scan logs later for
successful and failed attempts.

The central separation is:

-   Student JWT identifies the student.
-   Coupon token identifies/authorizes one coupon.
-   Database state determines whether that coupon is valid and unused.
-   Scanner credentials identify the trusted device.
-   Backend enforces all eligibility and redemption rules.
