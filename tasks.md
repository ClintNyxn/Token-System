## authentication
1. check if the login + signup is actually bullet proof
    - if it's not -> document how -> and fix 
    - if it's fine -> move on to jwt
        - learn jwt + protected resources and routes
2. upon login, create and send user a jwt along with success msg
    - each protected route must have authentication middleware
    - learn about middleware
    - verification should bullet proof
        - learn about every situation where verification should fail / pass

## Qr generation apis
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


### questions
1. i still dont understand how to make the login/signup persistant. is there something im missing?? or is it fine how it is rn?
2. how do we make token stay in cookie. and will it come with every req automatically? is ther some method to make that happen?