# SalonCare: Saloon Management System

A web app where customers book salon services with a stylist, and salon owners and stylists manage the requests. Built by **Team 2** as a college group project.

## Team

| Member |
|---|
| Manasa |
| Gokilan |
| Naveen |
| Priyanka |
| Varshaulavi |
| Prabhjot |
| Harish |
| Kotramma |
| Raju |
| Amaan |

## Tech stack

| Part | Technology |
|---|---|
| Frontend | React 19, Vite, React Router |
| Login | Firebase Authentication (phone number + OTP, and Google once linked) |
| Database | Cloud Firestore |
| Payment | Razorpay Checkout when a key is set, otherwise simulated |

## Features

### Customer
| Screen | What it does |
|---|---|
| Login | Mobile number (+91, starts with 6 to 9, 10 digits) and a 6 digit OTP, 5 minute timer, resend limit of 4 |
| Registration | Name (3 to 20 letters), age (1 to 146), gender |
| Home | Offer banner, stylist search, main category (Men, Women, Child), sub category, popular stylists |
| Stylist list | Stylists from the database, sorted by rating, with Sort by, City and Language filters |
| Stylist details | Services, about, certifications and professional gallery |
| Service request | Pick services, date and time, total price, send the request |
| Salon request | Choose a salon, send the request, wait for the salon to accept |
| Payment | Pay Now or Pay Advance (50%) |
| My orders | Upcoming, Completed and Cancelled tabs with a status label on every order |
| Order details | Services, payment, review, cancel appointment |
| Reschedule | Accept the new time offered by the stylist, call, or chat in the app |
| Rating and review | Stars and a written review for a completed service |
| Profile | View and edit photo, name, age, gender and location |

### Salon owner
Logs in with the same phone login and sees the requests for their salon, with **Accept** and **Reject** buttons.

### Stylist
Logs in with the same phone login, sees their appointments, can send a **reschedule offer**, chat with customers, and **start** and **complete** a service.

## Getting started

### 1. Requirements
- Node.js (LTS version) and Git
- A GitHub account that has been invited to this repository

### 2. Install

```bash
git clone https://github.com/Manasadn/Saloon-Management.git
cd Saloon-Management
npm install
```

### 3. Add the Firebase settings

Create a file named `.env` in the project root, next to `package.json`:

```
VITE_FIREBASE_API_KEY=
VITE_FIREBASE_AUTH_DOMAIN=
VITE_FIREBASE_PROJECT_ID=
VITE_FIREBASE_STORAGE_BUCKET=
VITE_FIREBASE_MESSAGING_SENDER_ID=
VITE_FIREBASE_APP_ID=
# Optional: without this, payment is simulated
VITE_RAZORPAY_KEY_ID=
```

The values come from the team's Firebase project. Ask Manasa for them privately. **Never upload the `.env` file to GitHub.**

### 4. Run

```bash
npm run dev
```

Open `http://localhost:5173`.

### 5. Test login

Real SMS messages are not sent in development. The Firebase project has **test phone numbers** with fixed codes. Ask Manasa for them.

## Database (Cloud Firestore)

| Collection | Holds |
|---|---|
| `customer` | One document per customer (ID is the login ID): name, age, gender, mobile number, photo, status |
| `stylist` | Name, role, experience, rating, city, language, services, about, certifications, gallery |
| `salon` | Name, type, area, contact, address |
| `appointment` | One document per booking: customer, stylist, services, date, time, price, salon, request status, payment, rating |
| `staff` | Salon owners and stylists: role plus the salon or stylist they manage |
| `chats` | One chat per customer and stylist, with a `messages` subcollection |
| `state`, `city`, `area` | Location lists for the dropdowns |

### Status codes

| Field | Code | Meaning |
|---|---|---|
| `status` | AA / IA | Active / Inactive |
| `request_status` | RS / AC / RJ | Requested / Accepted / Rejected |
| `order_status` | SC / IN / CP / CA | Scheduled / In progress / Completed / Cancelled |
| `payment_status` | PAID | Payment recorded |

## Security

Firestore rules make sure that:

- a customer can read and change only their own profile and their own bookings
- stylists and salons can be read by logged in users but not changed from the app
- a salon owner can see and answer only the requests for their own salon
- a stylist can see only their own appointments and change only the reschedule offer and the order status
- a chat can be read only by its customer and its stylist

## Project structure

```
src/
  components/   ProtectedRoute, StaffRoute
  pages/        one file per screen
  utils/        orderStatus.js (status labels)
  firebase.js   Firebase setup (reads the .env values)
  App.jsx       routes and navigation bar
```

## Teamwork rules

1. Never push to `main`. Work on your own branch: `git checkout -b feature/your-part`
2. Run `git pull origin main` before you start.
3. Open a Pull Request when your part works. Manasa reviews and merges.
4. Never upload `.env` files, keys or passwords.

## Known limitations

- Payments are not verified on a server, so the recorded payment status cannot be fully trusted. Without a Razorpay key, payment is simulated.
- The gallery shows text tiles. Real photos would need Firebase Storage.
- Google can be linked at sign up and then used to log in. The Facebook button is coded but not working because of unresolved Meta app settings. The Apple button needs a paid Apple Developer account and is not set up.
- Salon owners and stylists are added by creating a `staff` document in the Firebase console, since there is no admin screen.

## Screens from the design document

The screens follow the project's screen specification document (Home, Stylist selection, Cart, Phone authentication, Registration, Reschedule, Salon request, Payment, Profile and order history, Ratings).