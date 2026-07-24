# 🏠 SmartRentPay

![React Native](https://img.shields.io/badge/React%20Native-0.79-blue?logo=react)
![Django](https://img.shields.io/badge/Django-5.x-green?logo=django)
![Python](https://img.shields.io/badge/Python-3.x-blue?logo=python)
![Expo](https://img.shields.io/badge/Expo-React%20Native-black?logo=expo)
![SQLite](https://img.shields.io/badge/Database-SQLite-blue)
![License](https://img.shields.io/badge/Status-Final%20Year%20Project-success)

A full-stack rental management system developed as a Final Year Project. SmartRentPay streamlines property management by enabling landlords to manage rental properties while allowing tenants to search properties, pay rent via M-Pesa, communicate with landlords, and submit maintenance requests through a modern mobile application.

---

## 📱 Project Overview

SmartRentPay is a mobile-based rental management platform designed to simplify interactions between landlords and tenants.

The application provides secure authentication, property listings, M-Pesa rent payments, real-time messaging, maintenance management, notifications, reviews, and landlord analytics.

---

# ✨ Features

## 👤 Authentication

- User Registration
- Secure Login
- JWT Authentication
- Landlord & Tenant Roles

---

## 🏠 Property Management

- Browse available properties
- View property details
- Property image gallery
- Property videos
- Property location on map
- Property availability status

---

## 💳 Rent Payments

- M-Pesa STK Push Integration
- Rent payment history
- Payment confirmation
- Payment tracking

---

## 🔧 Maintenance Requests

- Submit maintenance requests
- Track maintenance status
- Landlord response management

---

## 💬 Real-Time Chat

- Tenant-Landlord Messaging
- Real-time communication
- Chat history

---

## 🔔 Notifications

- Payment notifications
- Maintenance updates
- Property notifications

---

## ⭐ Reviews

- Leave property reviews
- View landlord ratings

---

## 📊 Landlord Dashboard

- Property analytics
- Payment overview
- Tenant management
- Property management

---

# 🛠 Tech Stack

## Frontend

- React Native
- Expo Router
- TypeScript
- Axios

## Backend

- Python
- Django
- Django REST Framework
- Django Channels
- JWT Authentication

## Database

- SQLite (Development)

## Payment Integration

- Safaricom M-Pesa Daraja API

---

# 📂 Project Structure

```
SmartRentPay
│
├── frontend
│   └── SmartRentPayNew
│
└── project
    └── rent
```

---

# 🚀 Getting Started

## Clone Repository

```bash
git clone https://github.com/Eduh-1/SmartRentPay.git

cd SmartRentPay
```

---

# Backend Setup

Navigate to the backend:

```bash
cd project
```

Create virtual environment

```bash
python -m venv venv
```

Activate it

### Windows

```bash
venv\Scripts\activate
```

### Linux / macOS

```bash
source venv/bin/activate
```

Install dependencies

```bash
pip install -r requirements.txt
```

Run migrations

```bash
python manage.py migrate
```

Start server

```bash
python manage.py runserver
```

---

# Frontend Setup

Navigate to frontend

```bash
cd frontend/SmartRentPayNew
```

Install packages

```bash
npm install
```

Start Expo

```bash
npx expo start
```

---

# 📸 Screenshots

## Login

```
Add screenshot here
```

---

## Tenant Dashboard

```
Add screenshot here
```

---

## Property Details

```
Add screenshot here
```

---

## Rent Payment

```
Add screenshot here
```

---

## Maintenance Requests

```
Add screenshot here
```

---

## Landlord Dashboard

```
Add screenshot here
```

---

# 🔒 Security

Sensitive information such as:

- API Keys
- Django Secret Key
- M-Pesa Credentials
- Environment Variables

are stored using environment variables and are not included in this repository.

---

# 📈 Future Improvements

- Email notifications
- Push notifications
- Online lease agreements
- Tenant verification
- Admin dashboard
- Multi-language support
- Cloud deployment
- PostgreSQL support

---

# 👨‍💻 Author

**Edwin Ngugi**

Bachelor of Science in Information Technology

Technical University of Mombasa

GitHub:
https://github.com/Eduh-1

---

# 📄 License

This project was developed for educational purposes as a Final Year Project.
