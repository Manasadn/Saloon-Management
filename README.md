# Saloon Management System

A customer-side Salon Management web application built with **React + Vite**, using **Cloud Firestore (Firebase)** for the database and **SMS Mantra** for OTP/SMS notifications.

## Features / Screens

1. **Home Screen** – Select main category (Men, Women, Children) and subcategories (e.g., Hair care, Body care).
2. **Stylist Selection Screen** – Browse stylists by rating, view details, certifications, and professional gallery.
3. **Cart / Service Request Screen** – Review selected services, duration, price, pick appointment date/time, and confirm (or call/chat).
4. **Phone Authentication** – `+91` 10-digit mobile number login with 6-digit OTP verification.
5. **Registration / Sign Up** – Enter First Name, Last Name, Age, and Gender to create a customer profile.
6. **Reschedule Screen** – Accept a stylist's rescheduled offer or reach out via Call/Chat.
7. **Salon Selection & Acceptance** – Browse nearby salons, send booking requests, and proceed to payment once accepted.
8. **Select Payment Method** – Choose **Pay Now** (full amount) or **Pay Advance** (partial payment, balance after service).
9. **Profile & Order History** – View/edit profile details (Name, Age, Gender, Location) and track upcoming/completed orders.
10. **Ratings & Review Screen** – Submit star ratings and written feedback for stylists.

## Tech Stack

- **Frontend:** React + Vite
- **Database:** Firebase Cloud Firestore
- **Third-Party API:** SMS Mantra (OTP & notifications)

## How to Run Locally

```bash
npm install
npm run dev
'''
