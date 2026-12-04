# Digital Mess Coupon System
## Authentication, database design & QR Generation architecture

**Signup:**
- Validate student against the existing `students` table.
- Hash password using bcrypt.
- Store URN and password hash in `users`.
- Do NOT generate a JWT just because someone signed up.

**Login:**
- User submits URN and password.
- Backend retrieves user and compares password using bcrypt.
- If correct, generate JWT using `jwt.sign()`.
- Send JWT to the client.

**When do we use it?**
- profile.
- today's menu.
- requesting a QR code.

### 3. QR generation: What does the student send?

```http
POST /coupons/qr
Authorization: Bearer <JWT>
```

The backend:
1. Verifies JWT.
2. Gets student's URN from req.user.sub.
3. Checks current server date and time.
4. Determines which meal is currently active.
5. Checks whether the student is allowed to redeem that meal.
6. Retrieves the corresponding coupon.
7. Returns its QR code.

Is the meal currently active?
        +
Does the student have a valid coupon?
        +
Has it already been redeemed?
        =
Can the student receive a usable QR?

**Important:** Don't trust `req.body.meal` or a client-supplied date/time to decide eligibility. The server determines the actual meal and time. If the client requests a particular meal, validate it against the server's schedule.

### 4. What goes inside the QR code?

Do NOT put this directly into the QR:

```json
{
    "urn": "1234567890",
    "meal": "breakfast",
    "date": "2026-12-04"
}
```

Reasons:
- Anyone can read this information.
- Anyone (non-server) can create another JSON object.
- It doesn't prove that the coupon is legitimate.
- It doesn't prevent reuse.

Instead, generate a cryptographically random, unguessable token. **i dont understand this entire part yet**

The backend stores its hash in PostgreSQL, associated with the student's coupon.
When the scanner sends this token, the backend looks up the corresponding coupon. 
The QR token is separate from the student's JWT.

| Token | Purpose |
|---|---|
| Student JWT | Identifies authenticated student |
| Coupon token | Identifies a specific meal coupon |
| Scanner credentials | Authenticate the QR reader/device |

### 5. PostgreSQL database design

**A. meals**
Stores the four meal types and their timings.

| id | name | start_time | end_time |
|---|---|---|---|
| 1 | Breakfast | 08:00 | 10:00 |
| 2 | Lunch | 13:30 | 15:30 |
| 3 | Snacks | 17:00 | 19:00 |
| 4 | Dinner | 20:00 | 21:30 |

**B. coupons** **i dont understand this part very well rn**
One record per student per meal session.

| id | student_urn | session_id | status | token_hash |
|---|---|---|---|---|
| 1 | 123 | 1 | used | hash1 |
| 2 | 456 | 2 | unused | hash2 |
| 3 | 789 | 1 | unused | hash3 |

Additional fields:
- `issued_at`
- `redeemed_at`

Unique constraint: `(student_urn, session_id)`. **why are we using session_id??**

**D. scan_logs** **what's the deal with coupon id?? like why is this even a thing rn?**
Stores redemption attempts and their outcomes.

| id | coupon_id | scanner_id | scanned_at | result |
|---|---|---|---|---|
| 1 | 1 | 5 | 08:15 | success |
| 2 | 1 | 5 | 08:20 | already_used |

This is important for analytics.

You can calculate:
- Total breakfast consumption.
- Total lunch consumption.
- Meal-wise consumption.
- Peak arrival times.
- Failed and duplicate scans.

You can also keep a separate `menu` and `menu_items` structure for food information.

**Why this schema?**

You avoid redundant meal tables, retain historical records, and can aggregate consumption across dates using SQL.

The date does not need to be a primary key. Use normal IDs as primary keys and enforce uniqueness through database constraints.

---

### 6. Ensuring one-time QR redemption and meal timing

There are two separate restrictions:

**A. One coupon per student per meal per day**

Enforce this using:

```text
UNIQUE(student_urn, session_id)
```

**B. One successful redemption**

When the reader scans a QR:

1. Find the coupon using the token hash.
2. Check its meal session.
3. Check whether the meal is currently active.
4. Check whether the coupon is unused.
5. Mark it as used.
6. Record the scan.
7. send success message. 

The entire redemption operation must be atomic using a PostgreSQL transaction or conditional update.

If two scanners attempt to redeem the same coupon simultaneously, only one should succeed.

A second scan should return:

```json
{
    "success": false,
    "message": "Coupon already used"
}
```

The backend must enforce meal timings. Hiding a QR after breakfast ends in the frontend is NOT sufficient.

---

### 7. How does the QR reader authenticate?

The reader is NOT the student.

It is a trusted device operated by the mess administrator.

Therefore, it needs its own authentication mechanism.

Recommended initial approach:

- Register each scanner as a trusted device.
- Give it its own credentials/API key.
- Authenticate the device when it communicates with the backend.
- Ideally exchange its device credentials for a short-lived JWT.
- Associate each scan with the scanner's ID.

The reader should NOT have an indefinite JWT.

A device-specific credential can be long-lived and securely stored, rotated and revoked. Its access JWT should be short-lived.

For a more mature deployment, consider mutual TLS (mTLS).

**Reader request:**

```http
POST /coupons/redeem
Authorization: Bearer <SCANNER_JWT>
Content-Type: application/json
```

```json
{
    "couponToken": "8f7a9c2d..."
}
```

The backend:
- Authenticates the scanner.
- Finds the coupon.
- Validates meal and timing.
- Checks single-use status.
- Updates the coupon record.
- Inserts a scan log.
- Returns success or failure.

The reader does NOT directly modify PostgreSQL. It communicates with your API, and the API performs the database operations.

---

### 8. Important distinction: Which database gets updated?

The scanner should not modify the `meals` table.

That table contains meal definitions and timings.

The scanner updates:

- `coupons`: marks a coupon as redeemed.
- `scan_logs`: records the redemption attempt.

The `meals` and `meal_sessions` tables provide the information needed to validate the coupon.

---

### 9. Complete architecture flowchart

```mermaid
flowchart TD
    A[Student] --> B{Signup or Login}

    B -->|Signup| C[Validate URN against students table]
    C --> D[Hash password with bcrypt]
    D --> E[Insert into users table]
    E --> F[Signup successful]

    B -->|Login| G[Retrieve user from PostgreSQL]
    G --> H[bcrypt.compare]
    H -->|Invalid| I[Reject login]
    H -->|Valid| J[jwt.sign]
    J --> K[Send JWT to client]

    K --> L[Student makes protected request]
    L --> M[Authenticate middleware]
    M --> N[jwt.verify]
    N -->|Invalid| O[401 Unauthorized]
    N -->|Valid| P[Attach decoded payload to req.user]

    P --> Q[POST coupons/qr]
    Q --> R[Get URN from req.user.sub]
    R --> S[Determine current meal using server time]
    S --> T[Find or create coupon]
    T --> U[Generate random coupon token]
    U --> V[Store token hash in PostgreSQL]
    V --> W[Return QR to student]

    W --> X[Student presents QR to scanner]
    X --> Y[Scanner authenticates using its credentials]
    Y --> Z[POST coupons/redeem with coupon token]

    Z --> AA[Verify scanner authorization]
    AA --> AB[Find coupon using token hash]
    AB --> AC{Valid meal and time?}
    AC -->|No| AD[Reject scan]
    AC -->|Yes| AE{Already redeemed?}
    AE -->|Yes| AF[Reject duplicate scan]
    AE -->|No| AG[Atomic PostgreSQL transaction]
    AG --> AH[Mark coupon as used]
    AH --> AI[Insert scan_logs record]
    AI --> AJ[Return success to scanner]
    AJ --> AK[Student receives meal]

    AI --> AL[Analytics queries]
    AL --> AM[Admin dashboard]
```

### 10. Recommended implementation order

1. JWT generation after successful login.
2. Authentication middleware.
3. Protected `GET /me` endpoint.
4. Student/admin roles and authorization middleware.
5. Meals and meal_sessions schema.
6. Menu management APIs.
7. Coupons schema and daily coupon generation.
8. QR token generation and retrieval.
9. Scanner authentication.
10. Atomic QR redemption and scan logging.
11. Analytics APIs and dashboard.

**Core principle:**

JWT establishes who the student is.

The coupon establishes whether they're entitled to a particular meal.

The scanner establishes which trusted device is redeeming that coupon.

PostgreSQL is responsible for enforcing the actual business rules.