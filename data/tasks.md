<!-- ## authentication
1. check if the login + signup is actually bullet proof
    - if it's not -> document how -> and fix 
    - if it's fine -> move on to jwt
        - learn jwt + protected resources and routes
2. upon login, create and send user a jwt along with success msg
    - each protected route must have authentication middleware
    - learn about middleware
    - verification should bullet proof
        - learn about every situation where verification should fail / pass
3. Verifies JWT.
4. Gets student's URN from req.user.sub. -->


## Change from localStorage method to Cookie method.
    - how to do it
    - how to undo it
    - extra info from chatgpt or whatever

## understand workings of Qr generation apis
```
POST /coupons/qr
Authorization: Bearer <JWT>
```
## begin work on Qr Generation api
1. Checks current server date and time to determines which meal is currently active.
2. how would time even work. like backend time is source of truth, but how would client set their time, based on my time. and then how will their clock keep getting time from mine??
#### THESE ARE ALL PROTECTED ROUTES HERE (meaning, they're below auth middleware)
5. GET /generate -> decide meal based on current time + check db to see it's not been redeemed already -> generate and send qr
    - Original token → goes inside the QR.
    - Hashed token → stored in PostgreSQL.
    - Scanner reads original token and sends it to your backend.
    - Backend hashes it and checks whether it matches a stored coupon.

<!-- extra improvements after this -->
5. add a refresh button to update time and date ?? 
6. on the food-server side, they can see face of the person on their screen to check if qr wasnt used by someone else.

**Important:** Don't trust `req.body.meal` or a client-supplied date/time to decide eligibility. The server determines the actual meal and time. If the client requests a particular meal, validate it against the server's schedule.

### questions
1. i still dont understand how to make the login/signup persistant. is there something im missing?? or is it fine how it is rn?
2. how do we make token stay in cookie. and will it come with every req automatically? is ther some method to make that happen?

## handle situations where people can keep sending consecutive reqs. 
## learn about the schema used for user table in prisma. you dont know most of it. it was ai made


## under stand why verify is in the way it is
## implement RBAC/ABAC

verify.js should be a middleware