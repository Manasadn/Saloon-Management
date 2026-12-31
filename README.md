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
| Login | Firebase Authentication: phone number with OTP. Google, Facebook and Apple can be linked to a phone account |
| Database | Cloud Firestore |
| Payment | Razorpay Checkout when a test key is set, otherwise a simulated payment |
| Styling | Plain CSS (`App.css` and `theme.css`), Poppins and Playfair Display fonts |

## Features

### Customer

| Screen | What it does |
|---|---|
| Login and sign up | Mobile number (+91, starts with 6 to 9, 10 digits), a 6 box OTP, 5 minute timer, resend limit of 4 |
| Registration | First name (3 to 20 letters), last name, age (1 to 146), gender, state, city and area, Terms checkbox. Google, Facebook and Apple buttons link a social account |
| Home | Rotating offer banner, stylist search, categories (Men, Women, Children), a services grid, popular stylists, featured salons |
| Subcategories | Picture tiles (Hair care, Body care, Beard care, Makeup). At least one must be chosen. The choice is saved |
| Stylist list | Stylists from the database with photos, tags, and Sort by, City, Language and Country filters |
| Stylist details | Services with checkboxes, brands, about, work gallery, certifications |
| Service request | Selected services with **Add more**, service address with **Change address**, date and time, Call and Chat |
| Salon request | Choose a salon (photo, chair photos, contact, location), send the request, wait for the answer |
| Payment | Pay Now or Pay Advance (50%) |
| My orders | Upcoming, Completed and Cancelled tabs with a status label on every order |
| Order details | Services, payment, review, cancel appointment (until the service starts) |
| Reschedule | Confirm the time offered by the stylist, see the salon distance, Call, Chat |
| Rating and review | Stars and a written review for a completed service |
| Inbox and chat | Live text chat with a stylist, with a list of all chats |
| Profile | View and edit photo, name, age, gender and location |

### Salon owner

Logs in with the same phone login and sees the requests for their salon, with **Accept** and **Reject** buttons.

### Admin

Logs in with the same phone login and opens the **Admin** screen, where salon owners and stylists can be added or removed. The first admin is created by hand in the Firebase console.

### Stylist

Logs in with the same phone login, sees their appointments, sends a **reschedule offer**, **starts** and **completes** a service, and chats with customers from **Messages**.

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

### 5. Other commands

| Command | What it does |
|---|---|
| `npm run lint` | Checks the code for problems |
| `npm run build` | Builds the app for production |

### 6. Test login

Real SMS messages are not sent in development. The Firebase project has **test phone numbers** with fixed codes, one for a customer, one for a salon owner and one for a stylist. Ask Manasa for them.

## Database (Cloud Firestore)

| Collection | Holds |
|---|---|
| `customer` | One document per customer (the ID is the login ID): name, age, gender, mobile number, state, city, area, photo, status |
| `stylist` | Name, role, experience, rating, city, language, phone, services, about, certifications, gallery |
| `salon` | Name, type, area, distance, contact, address |
| `appointment` | One document per booking: customer, stylist, services, date, time, price, address, location ids, salon, request status, payment, rating |
| `staff` | Admin, salon owners and stylists: role plus the salon or stylist they manage |
| `chats` | One chat per customer and stylist, with a `messages` subcollection |
| `state`, `city`, `area` | Location lists for the dropdowns |

Stylists, salons and locations are created by the project owner in the Firebase console. `staff` documents are created from the Admin screen, except the first admin, which is created by hand.

### Status codes

| Field | Code | Meaning |
|---|---|---|
| `status` | AA / IA | Active / Inactive |
| `request_status` | RS / AC / RJ | Requested / Accepted / Rejected |
| `order_status` | SC / IN / CP / CA | Scheduled / In progress / Completed / Cancelled |
| `payment_status` | PAID | Payment recorded |

## Security

The rules are in `firestore.rules`. To use them, open the Firebase console, go to Firestore Database, then Rules, paste the file, and click Publish.

| Who | Allowed |
|---|---|
| Customer | Read and edit their own profile. Create bookings. Change only their own booking, and only in the allowed steps: send to a salon, pay after acceptance, cancel before the service starts, confirm a reschedule, rate once after completion |
| Salon owner | See the requests for their salon and move a requested booking to accepted or rejected |
| Stylist | See their own appointments, send a reschedule offer, start a service, complete a service |
| Admin | Add and remove salon owners and stylists. Cannot create other admins |
| Chat | Only the customer and the stylist of that chat can read and write it |
| Stylists, salons, locations | Readable by logged in users, never changed from the app |

## Project structure

```
public/images/   illustrations (replace with .jpg files of the same name to use photos)
src/
  components/    AuthShell, BottomNav, LocationPicker, Pic, ProtectedRoute,
                 SocialButtons, StaffRoute
  pages/         one file per screen (including AdminPanel)
  utils/         chat.js, locations.js, orderStatus.js
  firebase.js    Firebase setup (reads the .env values)
  App.jsx        routes and navigation
  App.css, theme.css, index.css
firestore.rules  security rules
```

## Teamwork rules

1. Never push to `main`. Work on your own branch: `git checkout -b feature/your-part`
2. Run `git pull origin main` before you start.
3. Open a Pull Request when your part works. Manasa reviews and merges.
4. Never upload `.env` files, keys or passwords.

## Known limitations
-Payments are not verified on a server, so the recorded payment status cannot be fully trusted. Without a Razorpay key, payment is simulated.
-Google can be linked at sign up and then used to log in. The Facebook button is coded but not working because of unresolved Meta app settings. The Apple button needs a paid Apple Developer account and is not set up.

## Screens from the design document

The screens follow the project's screen specification document. The database tables in that document were written for a clinic project, so this app uses `stylist`, `salon` and `appointment` collections instead.