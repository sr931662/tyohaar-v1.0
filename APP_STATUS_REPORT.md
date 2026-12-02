# Tyohaar mobile app + server: status report (30 Nov 2026)

## Kaise check kiya, aur kya nahi

Check hua:
- App ki API calls code se nikaal kar server ke routes se milayi.
- App ke 187 alag routes live server par dekhe. Sab maujood hain.
- Public data (packages, occasions, cities, legal pages) live server se padha.
- Dead button aur na khulne wali screens code mein dhoondhi.
- App ke 230 automated tests pass.
- Server: kal 490 unit tests pass hue the. Uske baad booking date rule badla, jiske baad 117 chune hue tests pass hue. Integration tests nahi chalaye.

Check **nahi** hua:
- Phone par har button daba kar nahi dekha.
- Login wale routes ka sirf maujood hona confirm hua, unka asli jawab nahi (test account se login nahi kiya).
- Production par koi data nahi banaya, isliye booking, payment, OTP, push notification, Google login aur upload shuru se aakhir tak test nahi hue.

## Jo kaam nahi kar raha

| # | Kya | Asar | Kahan |
|---|---|---|---|
| 1 | Review likhne ya dekhne ka raasta nahi | Review wali screen tak sirf Catalogue screen se pahuncha ja sakta hai, aur Catalogue screen ko koi button nahi kholta | `lib/screens/catalogue_screen.dart`, `product_detail_screen.dart` |
| 2 | Raise Ticket mein "Attachments" box | Dabane par kuch nahi hota | `lib/screens/raise_ticket_screen.dart:139` |
| 3 | Vendor ki "My Packages" list | Sirf pehle 20 packages aayenge. App `per_page` bhejta hai, server `page_size` samajhta hai | `lib/data/services/vendor_service.dart:146` |
| 4 | Vendor Detail aur Memories screens | App mein inhe kholne wala koi button nahi | `vendor_detail_screen.dart`, `memories_screen.dart` |
| 5 | Phone OTP | Server par band hai (`phone_otp_enabled: false`). Email OTP chalu hai | Server settings |

## Code mein theek, par abhi live nahi

| Kya | Live karne ke liye |
|---|---|
| Kal se booking ki date | Server deploy aur naya app release |
| Event ka time chunna | Server deploy aur naya app release |
| Admin panel mein naam (website) | Server aur web deploy |

Jab tak yeh deploy nahi hote, users ko purana behaviour hi milega (15 din, fix time).

## Area-wise connection

"Route OK" ka matlab: app jis address ko call karta hai, woh server par maujood hai.

| Area | Server connection | Baaki phone par test karna |
|---|---|---|
| Login, signup, forgot password | Route OK | Email OTP, Google login |
| Home, packages, package detail | Route OK, live data aa raha (26 packages, 11 occasions) | Images, scrolling |
| Booking flow | Route OK, automated tests pass | Ek poori booking |
| Payment | Route OK, Razorpay configured | Asli payment (live key hai, paisa katega) |
| My bookings, detail, cancel, invoice | Route OK, cancel ke reasons server se match | Invoice download |
| Events, invitations, guests, gate scan | Route OK | QR scan, share, email invite |
| Profile, address, account delete | Route OK | Photo upload, location |
| Support, feedback, FAQ, legal, refer & earn | Route OK (upar wala #2 chhodkar) | Ticket reply |
| Notifications | Route OK | Push notification aana |
| Vendor: dashboard, bookings, packages, earnings, bank, availability, media | Route OK (upar wala #3 chhodkar) | Upload, import/export |

## Chhoti baatein

- Vendor app in server features ko kahin use nahi karta: document delete, item/service image delete, common item ko kisi ek package se jodna ya hatana.
- `listReferrals` `referrals/` call karta hai, jo `http://` par redirect hota hai. Abhi koi screen ise use nahi karti, par aage use karne se pehle aakhri `/` hatana chahiye.
- Speed: database wali public calls 0.7 se 1.1 second leti hain, bina database wali 0.2 second. Wajah shayad database (Singapore) aur server (Mumbai) ki doori hai.
- Cancel aur reschedule ke liye 48 ghante ka rule hai, isliye kal ki urgent booking cancel nahi ho payegi.
