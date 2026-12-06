# Token System --- Backend Improvement Plan

**Goal:** Turn the university meal-token app into a secure, reliable,
interview-worthy project. Improve the existing Express + Prisma +
PostgreSQL backend incrementally; do not rewrite working code without a
reason.

## email verification / otp system for signup / login.

## Current baseline

Already implemented: Express API, student import from JSON, PostgreSQL,
Prisma migrations/client, Zod input validation, bcrypt password hashing,
JWT login, and JWT authentication middleware.

**Current limitation:** This is a solid learning foundation, not yet
production-ready. The priorities below address the main gaps identified
in the current code.

## Phase 1 --- Fix the foundations

  -----------------------------------------------------------------------
  Problem / risk          Action                  Concepts to understand
                                                  first
  ----------------------- ----------------------- -----------------------
  `Student` and `User`    Rename Prisma models to Primary/foreign keys,
  share a URN, but the    singular `Student` and  one-to-one relations,
  database does not       `User`; add a           referential integrity,
  enforce their           one-to-one relation     Prisma migrations
  relationship.           with `User.urn` as a    
                          foreign key to          
                          `Student.urn`. Create   
                          and apply a migration.  

  Signup checks and       Keep the uniqueness     Race conditions, unique
  inserts can race;       constraint; catch       constraints, atomicity
  duplicate-key errors    Prisma                  
  may become HTTP 500s.   unique-constraint       
                          errors and return       
                          `409 Conflict`.         

  Signup accepts a        Remove the unused       Trust boundaries,
  username but does not   username from signup    source of truth,
  use it; imported        input, or explicitly    request validation
  student data should be  compare it with the     
  authoritative.          student record. Prefer  
                          not to trust            
                          client-supplied         
                          identity data.          

  JWT validation should   Validate `JWT_SECRET`   JWT claims (`sub`,
  check expected claims   at startup; add and     `iss`, `aud`, `exp`),
  and configuration.      verify `issuer` and     signing
                          `audience`; validate    vs. verification,
                          `decoded.sub` before    environment variables
                          assigning `req.user`.   
                          Keep the algorithm      
                          restricted to HS256.    

  Login can be repeatedly Add rate limiting to    Brute-force attacks,
  guessed.                login and signup;       IP-based rate limiting,
                          choose limits           denial of service
                          appropriate to real     
                          usage.                  

  Password policy and     Set sensible password   Hashing vs. encryption,
  hashing parameters need length limits; account  salts, password-hashing
  consideration.          for bcrypt's 72-byte    cost, UTF-8 byte length
                          input limit; benchmark  
                          the cost factor.        
                          Consider Argon2id       
                          later, if useful.       

  Responses and error     Use consistent HTTP     HTTP semantics,
  handling are            statuses (`400`, `401`, authentication
  inconsistent.           `403`, `404`, `409`,    vs. authorization,
                          `500`); avoid leaking   information disclosure
                          internal errors or      
                          account information     
                          unnecessarily.          
  -----------------------------------------------------------------------

**Phase 1 completion check:** Valid signup/login works; invalid inputs
are rejected; duplicate signup returns a controlled response; protected
routes reject missing, invalid, and expired tokens; database relations
are enforced.

## Phase 2 --- Make the backend maintainable and testable

-   **Separate responsibilities:** introduce route files, controllers
    (HTTP request/response handling), and services (business logic).
    Keep middleware for authentication, validation, and shared concerns.
    Refactor gradually.
-   **Centralize errors:** add Express error-handling middleware and a
    consistent JSON error format. Do not send stack traces or secrets to
    clients.
-   **Validate configuration:** check required environment variables at
    startup and fail fast if configuration is missing. Keep `.env` out
    of Git; use deployment secrets in production.
-   **Add security basics:** use Helmet, request-body size limits,
    carefully configured CORS when the frontend is connected, and HTTPS
    in production. Never log passwords, full JWTs, or secrets.
-   **Add automated tests:** use Jest or Vitest and Supertest. Cover
    signup validation, duplicate signup, correct/incorrect login, and
    protected routes with missing, malformed, invalid, and expired
    tokens.
-   **Document the API:** describe endpoints, request/response shapes,
    authentication requirements, and error codes with OpenAPI/Swagger.

**Prerequisites:** Express middleware and error flow, module boundaries,
async/await and exceptions, unit vs. integration tests, HTTP
methods/status codes.

## Phase 3 --- Build the actual meal-token system

  -----------------------------------------------------------------------
  Feature / engineering   Action                  Concepts to understand
  risk                                            first
  ----------------------- ----------------------- -----------------------
  Students, staff, and    Add roles and           Authentication
  admins need different   role-based              vs. authorization,
  permissions.            authorization; check    least privilege
                          permissions on each     
                          protected operation.    

  QR codes could be       Generate unpredictable  Cryptographically
  copied or reused.       token identifiers;      secure randomness,
                          store token state and   token lifecycle, threat
                          expiry server-side;     modelling
                          validate every scan     
                          against the database. A 
                          QR code is an           
                          identifier, not proof   
                          by itself.              

  Two scanners may redeem Make redemption atomic  Transactions,
  the same token          (for example, a         concurrency, isolation,
  simultaneously.         conditional database    atomic updates
                          update or transaction)  
                          so only one request can 
                          change `UNUSED` to      
                          `USED`.                 

  Network retries may     Design redemption to be Idempotency keys, retry
  repeat a redemption     idempotent and return a semantics,
  request.                consistent result for   distributed-system
                          retries.                failures

  Disputes and debugging  Record audit events     Audit trails, event
  need traceability.      such as token creation, records, data retention
                          redemption, invalid     
                          scans, and admin        
                          actions.                
  -----------------------------------------------------------------------

**Prerequisites:** relational modelling, transactions, concurrency/race
conditions, HTTP retries, authorization, secure random identifiers.

## Phase 4 --- Deliver and demonstrate it professionally

-   Containerize the app and database with Docker.
-   Add GitHub Actions for automated tests and checks on every pull
    request.
-   Deploy to a production-like environment with HTTPS, managed secrets,
    database backups, and a documented recovery process.
-   Add structured logging, request IDs, health checks, and basic
    monitoring.
-   Run load and security tests; document what was tested and what
    limitations remain.

**Prerequisites:** Docker basics, CI/CD, deployment configuration,
observability, backup/recovery, performance testing.

## Interview-quality finish line

Be ready to explain and demonstrate:

1.  Why PostgreSQL and relational constraints fit this system.
2.  How password hashing and JWT authentication work---and what JWT does
    **not** protect.
3.  How authorization differs from authentication.
4.  How the database prevents duplicate users and double redemption
    under concurrent requests.
5.  How retries, errors, and tests are handled.
6.  How the app is deployed, monitored, and recovered.

**Engineering principle:** Prefer a well-tested modular monolith over
adding technologies for their own sake. Build each phase, test it,
document the trade-offs, and only then move on.
