# Nexus Client Portal

A web-based client management platform for digital agencies. Nexus gives agencies and their clients one secure place to communicate, share files and manage their work together.

This is my final-year project for the Bachelor of Science in Applied Computer Science at Daystar University (ACS 400), supervised by Mr. Watson Kanuku. It was inspired by my industrial attachment at Binary Limited, Nairobi.

## Features

- **Secure authentication** using JSON Web Tokens (JWT)
- **Real-time messaging** between agency staff and clients using Socket.io
- **File uploads** handled with Multer
- **Client management** for digital agencies
- [Add any other features you built, for example: user roles, project tracking, notifications, dashboard]

## Tech Stack

| Layer | Technology |
| --- | --- |
| Frontend | React (Vite) |
| Backend | Node.js, Express |
| Database | MongoDB |
| Real-time | Socket.io |
| Authentication | JWT |
| File uploads | Multer |

## Screenshots

[Add 2 to 4 screenshots here, for example the login page and the dashboard.]

```
![Login page](screenshots/login.png)
![Dashboard](screenshots/dashboard.png)
```

## Getting Started

### Prerequisites

- Node.js (v18 or later)
- MongoDB (local installation or a MongoDB Atlas connection string)
- npm

### Installation

1. Clone the repository

   ```bash
   git clone https://github.com/[your-username]/[repository-name].git
   cd [repository-name]
   ```

2. Install backend dependencies

   ```bash
   cd server
   npm install
   ```

3. Install frontend dependencies

   ```bash
   cd ../client
   npm install
   ```

4. Create a `.env` file in the backend folder (see below)

5. Start the backend

   ```bash
   cd server
   npm start
   ```

6. Start the frontend

   ```bash
   cd client
   npm run dev

### Environment Variables

Create a `.env` file in the backend folder. **Never commit this file.**

```
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_long_random_secret
```

Use the same variable names your code reads.

## Security Notes

- Passwords are [hashed before being stored. Keep this line only if it is true, for example with bcrypt].
- Protected routes require a valid JWT.
- Secrets are kept in environment variables and excluded from the repository with `.gitignore`.
- [Add any input validation or file upload restrictions you implemented.]

## Project Documentation

The full project documentation (Chapters 1 to 6) is available on request.

## Author

**Veronica Wamangu**
BSc Applied Computer Science, Daystar University
Email: veronicawamangu058@gmail.com
TryHackMe: [tryhackme.com/p/veronicawamangu0](https://tryhackme.com/p/veronicawamangu0)

## License

This project was developed for academic purposes.
