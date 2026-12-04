Digital Mess Coupon System

Problem
Paper coupons: every student must go to reception every month, sign, and collect coupons. Printing is a recurring cost that a digital system removes.
Scale: about 700 students eat in the mess. Guests also come occasionally.
Four meals a day: breakfast, snacks, lunch and dinner each need a coupon.
Lost or forgotten coupons: students struggle to explain and may miss food that day. With digital coupons there is nothing to carry or lose.
No data: nothing shows which meal is eaten most or when. This is unacceptable for a tech college. Every scan can now be logged and analysed.
Scattered menu: the weekly menu goes out on WhatsApp, a separate app. It should all be in one place.
Solution

A web/app system that uses the existing database of mess students. Students sign up and log in, and their coupons are simply there for each meal of the day. A scan at the mess QR readers records the meal.

How It Works
Access: students sign up or log in. Only students in the college mess database can do so.
Daily menu: each student sees the breakfast, snacks, lunch and dinner menu for the day. The mess admin updates the weekly menu inside the system, replacing WhatsApp.
Meal QR: when a meal's time starts, its QR code is available to the student in the app. It stays valid only until that meal ends and is single-use.
Scan: the student scans the QR at the mess QR readers, operated by the mess admin, and receives the meal.
Record: the scan updates the database.
Analytics: the logged scans feed a view of which meal, at what time, and how many.

### features yet to be discussed
Guests: out of scope for now. They keep using guest coupons, handed over as today, and mess admins do not manage them.
Notifications: in-app notifications for menu updates and meal times are assumed, not confirmed.
Single-use QR and analytics view: assumed, not confirmed.
Existing setup: QR readers and mess admins are reused, and the student database is provided to the project.

# flow of working
### login / signup
    #### concepts used
    1. bullet proofing client requests
    2. bcrypt for hashing passwords 

we're using two databases for now
    1. students - every senior and junior -> urn & name
    2. users - registered students
