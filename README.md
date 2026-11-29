# 📚 BOOKNEST — Personal Library Manager

**Organise your books. Track your reading. Build your reading journey.**

BOOKNEST is a personal library management web application designed to help readers organise their digital library, monitor reading progress, maintain notes, set reading goals and develop consistent reading habits.

It combines a clean, responsive interface with interactive features to create a personalised reading experience.

---

## ✨ Features

### 📖 Personal Library Management
- Add, edit and delete books.
- Organise books by genre and reading status.
- Search and filter your library.
- Track individual book progress.
- Automatically manage notes linked to deleted books.

### 📝 Notes & Knowledge Vault
- Create and manage reading notes.
- Save highlights and important thoughts.
- Link notes with individual books.
- Search and organise saved notes.

### 🎯 Reading Goals & Challenges
- Set personal reading goals.
- Track daily reading progress.
- Complete daily reading challenges.
- Monitor reading streaks.
- View reading activity through a calendar.

### 🏆 Achievements & Rewards
- Unlock achievements through reading activities.
- Earn lifetime reading points.
- Progress through reading levels.
- Track achievement history.

### 📊 Reading Statistics
- Monitor total books.
- Track completed, currently reading and wishlist books.
- Calculate pages read.
- View reading streaks and lifetime points.
- Explore your reading profile.

### 💾 Backup & Restore
- Export your BOOKNEST data as JSON.
- Restore your library using a backup file.
- Preserve your personal reading information.

### 🎨 User Experience
- Light and dark themes.
- Responsive layout.
- Interactive dashboard.
- Smooth transitions and animations.
- Mobile-friendly interface.

### 🔐 Authentication
- Firebase Authentication.
- Email and password login.
- User profile management.
- Firestore security rules for user-specific profile access.

---

## 🛠️ Technologies Used

| Technology | Purpose |
|---|---|
| HTML5 | Application structure |
| CSS3 | Styling and responsive design |
| JavaScript | Application logic |
| DOM Manipulation | Interactive interface |
| LocalStorage | Persistent browser-side data |
| Firebase Authentication | User authentication |
| Cloud Firestore | User profile data |
| Firebase Web SDK | Firebase integration |

---

## 📂 Project Structure

```text
BOOKNEST/
│
├── ASSESTS/
│
├── CSS/
│   └── style.css
│
├── JS/
│   ├── storage.js
│   ├── books.js
│   ├── notes.js
│   ├── goals.js
│   ├── api.js
│   ├── ui.js
│   ├── app.js
│   ├── firebase.js
│   ├── auth.js
│   ├── auth-ui.js
│   ├── streaks.js
│   ├── achievements.js
│   ├── challenges.js
│   └── points.js
│
├── index.html
├── auth.html
├── README.md
└── .gitignore
```

---

## 🚀 Getting Started

### Prerequisites

- A modern web browser.
- Visual Studio Code.
- Live Server extension.
- A Firebase project for authentication features.

### Installation

1. Clone the repository:

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
```

2. Open the project folder in Visual Studio Code.

3. Configure Firebase in:

```text
JS/firebase.js
```

4. Enable Email/Password Authentication in Firebase.

5. Configure the required Firestore database and security rules.

6. Install the Live Server extension in VS Code.

7. Right-click `index.html` and select **Open with Live Server**.

---

## 🔥 Firebase Configuration

BOOKNEST uses Firebase for authentication and user profile management.

To configure your own Firebase project:

1. Create a project in Firebase Console.
2. Register a Web App.
3. Copy your Firebase Web App configuration.
4. Add the configuration to `JS/firebase.js`.
5. Enable Email/Password authentication.
6. Create a Cloud Firestore database.
7. Configure appropriate Firestore security rules.

**Security Note:** Never upload Firebase Admin SDK private keys, service account credentials or other private secrets to a public repository.

---

## 📸 Screenshots

Screenshots of the application will be added here.

<!-- Add screenshots after capturing the final application UI. -->

---

## 💡 Project Highlights

- Modular JavaScript architecture.
- Reusable functions and DOM manipulation.
- Persistent data management using LocalStorage.
- Firebase-based authentication.
- Reading progress and activity tracking.
- Achievement and reward systems.
- Backup and restoration functionality.
- Responsive UI with light and dark themes.

---

## 🔮 Future Improvements

- Advanced reading analytics.
- Additional book discovery integrations.
- Improved reading recommendations.
- More customisation options.

---

## 👩‍💻 Author

**Bhavya Mishra**

B.Tech CSE — Generative AI

---

## 📄 License

This project is currently available for educational and portfolio purposes.