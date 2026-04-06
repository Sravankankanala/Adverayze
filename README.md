# Real-Time Chat Application

This project is a full-stack real-time chat application built as part of the **Adverayze Technical Assignment**. The application supports sending messages, deleting messages (for self and everyone), pinning messages, and real-time updates.

---

## 🚀 Features

* Send and receive messages
* Delete message for me
* Delete message for everyone
* Pin important messages
* Real-time updates using Socket.io
* Messages persist after refresh
* Clean and minimal UI
* RESTful API design

---

## 🛠 Tech Stack

### Frontend

* React (Vite)
* Axios
* Socket.io-client

### Backend

* Node.js
* Express.js
* MongoDB (Mongoose)
* Socket.io

---

## 📁 Project Structure

```
chat-app
 ┣ backend
 ┃ ┣ controllers
 ┃ ┣ models
 ┃ ┣ routes
 ┃ ┣ server.js
 ┃ ┗ package.json
 ┗ frontend
   ┣ src
   ┣ index.html
   ┣ package.json
   ┗ vite.config.js
```

---

## ⚙️ Setup Instructions

### 1. Clone Repository

```
git clone <your-repo-url>
cd chat-app
```

---

### 2. Backend Setup

```
cd backend
npm install
```

Create `.env` file:

```
MONGO_URI=your_mongodb_connection_string
PORT=5000
```

Run backend:

```
npm run dev
```

---

### 3. Frontend Setup

```
cd frontend
npm install
npm run dev
```

---

## 🔌 API Endpoints

### Send Message

```
POST /api/messages
```

Body:

```
{
  "content": "Hello"
}
```

---

### Get Messages

```
GET /api/messages
```

---

### Delete for Me

```
PUT /api/messages/delete/me/:id
```

---

### Delete for Everyone

```
PUT /api/messages/delete/all/:id
```

---

### Pin Message

```
PUT /api/messages/pin/:id
```

---

## ⚡ Real-Time Functionality

Socket.io is used for:

* New message updates
* Delete updates
* Pin updates

Clients receive updates without refreshing the page.

---

## 🧠 Design Decisions

* Used Socket.io for real-time messaging
* MongoDB for flexible message schema
* LocalStorage-based userId for multi-user simulation
* REST APIs for scalability
* Separate pinned message section for clarity

---

## ⚖️ Tradeoffs & Assumptions

* Authentication not implemented to keep scope minimal
* User identity simulated using localStorage
* Single chat room supported
* UI kept simple to focus on functionality

---

## 📌 Future Improvements

* User authentication
* Multiple chat rooms
* Typing indicators
* Message reactions
* File attachments

---

## 👨‍💻 Author

Built for Adverayze Technical Assignment.
