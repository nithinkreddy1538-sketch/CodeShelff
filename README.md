# 💻 CodeShelf — Open Source Programming Knowledge Base

[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)
[![Frontend: HTML5/CSS3/VanillaJS](https://img.shields.io/badge/Frontend-HTML5%20%7C%20CSS3%20%7C%20Vanilla%20JS-blue.svg)](#frontend)
[![Backend: Node.js/Express](https://img.shields.io/badge/Backend-Node.js%20%7C%20Express-lightgrey.svg)](#backend)
[![Database: SQLite](https://img.shields.io/badge/Database-SQLite-orange.svg)](#database)

**CodeShelf** is a lightweight, open-source web platform for archiving, organizing, and discovering programming solutions. Programs are organized into user-created subjects such as C Programming, Python, Data Structures, DBMS, Computer Networks, and more.

The platform is designed for public browsing and submissions without user accounts. Admin edits and deletions require a server-configured login.

## 🌐 Live Demo

**Try CodeShelf online:**

https://codeshelff.onrender.com/

---

## ✨ Features

* 📂 **User-Created Subjects**
  Create custom categories with names, icons, and descriptions, such as *Computer Networks*, *Artificial Intelligence*, and *Operating Systems*.

* 💾 **SQLite Storage with Seven-Day Retention**
  Subjects, folders, and programs are stored in an SQLite database and the full dataset is cleared after seven days without changes.

* 🎨 **Pure HTML5, CSS3 & Vanilla JavaScript**
  No frontend frameworks or build tools such as React, Vite, Webpack, or Babel are required.

* 🔍 **Instant Search & Filtering**
  Search across program titles, descriptions, source code, and tags.

* 🌈 **Syntax Highlighting**
  Supports syntax highlighting for languages including C, C++, Python, Java, SQL, JavaScript, Go, Rust, and more.

* 📋 **One-Click Copy & Download**
  Copy source code instantly or download programs using the appropriate file extension.

* ⏱️ **Complexity Information**
  Programs can include time complexity and space complexity information.

* 🖥️ **Sample Terminal Output**
  Display expected program output in a terminal-style interface.

* 📊 **Live Repository Statistics**
  Track the number of programs, subjects, and supported programming languages.

* 🏷️ **Tagging System**
  Add comma-separated tags to programs and filter programs by tag.

* 📁 **Folders / Units**
  Organize programs within folders or units under each subject.

* 📤 **JSON Backup Export**
  Export the complete programming library as a JSON backup.

---

## 🏛️ Architecture

```text
                 CodeShelf Web Application
                           │
       ┌───────────────────┴───────────────────┐
       │                                       │
┌──────────────┐                       ┌──────────────┐
│   Frontend   │  ◄── JSON REST API ──►│   Backend    │
│  HTML/CSS/JS │                       │ Express.js   │
└──────────────┘                       └───────┬──────┘
                                               │
                                       ┌───────▼──────┐
                                       │   SQLite DB  │
                                       │  Persistent  │
                                       └──────────────┘
```

---

## 🗄️ Database Schema

### `subjects`

| Column        | Description                        |
| ------------- | ---------------------------------- |
| `id`          | Auto-increment integer primary key |
| `name`        | Unique subject name                |
| `description` | Subject overview                   |
| `icon`        | Subject emoji or symbol            |
| `created_at`  | Creation timestamp                 |

### `programs`

| Column             | Description                            |
| ------------------ | -------------------------------------- |
| `id`               | Auto-increment integer primary key     |
| `subject_id`       | Foreign key referencing `subjects(id)` |
| `title`            | Program title / problem name           |
| `description`      | Problem explanation and logic          |
| `language`         | Programming language                   |
| `code`             | Complete source code                   |
| `sample_output`    | Expected execution output              |
| `time_complexity`  | Time complexity such as `O(N)`         |
| `space_complexity` | Space complexity such as `O(1)`        |
| `tags`             | Comma-separated tags                   |
| `created_at`       | Creation timestamp                     |
| `updated_at`       | Last update timestamp                  |

---

## 🚀 Quick Start

### Prerequisites

* [Node.js](https://nodejs.org/) v16 or newer
* npm

The project has been tested with Node.js v24.

### 1. Clone the Repository

```bash
git clone <your-repository-url>
cd Ideathon
```

### 2. Install Dependencies

```bash
npm install
```

For local admin access, copy `.env.example` to `.env` and set a private `ADMIN_USERNAME` and `ADMIN_PASSWORD` before starting the server.

### 3. Start the Application

```bash
npm start
```

### 4. Open the Application

Visit:

```text
http://localhost:3000
```

On the first launch, CodeShelf automatically creates the SQLite database and initializes the starter data.

---

## 🌐 Production Deployment

CodeShelf is also available online:

**Live application:**

https://codeshelff.onrender.com/

The Render Blueprint connects the web app to Render Postgres, so folders and programs are shared by everyone using the deployed app and survive web-service restarts. Local development continues to use SQLite unless `DATABASE_URL` is set.

Set `ADMIN_USERNAME` and `ADMIN_PASSWORD` in the deployment environment to enable the admin dashboard. Admin edits and deletions require a server-issued login token. Public program, subject, and folder submissions remain available.

### Data retention

The app keeps its full dataset, including built-in examples and user-created programs, subjects, and folders, for seven days after the most recent create, edit, or delete. Cleanup runs at startup and once per minute while the server is running. The app stays empty after the first full cleanup instead of restoring starter examples.

### Render database setup and local data import

The `render.yaml` Blueprint defines a free Render Postgres database and connects it to the web service through `DATABASE_URL`. Render's free Postgres databases expire 30 days after creation; upgrade the database before expiration if the deployed app needs to keep operating longer.

To copy the current local SQLite data (subjects, folders, and programs) into the new hosted database:

1. Deploy the Blueprint and wait for the app to finish its first startup.
2. Download or copy the database's **external** connection string from the Render dashboard. Keep it private.
3. Set `DATABASE_URL` in the local shell to that connection string.
4. Run `npm run import:sqlite -- --replace` from the project directory.

The import replaces the destination database contents with the local SQLite dataset, including starter data. It keeps record IDs and folder assignments and starts a fresh seven-day retention window. The `--replace` flag is required because the destination rows are replaced.

---

## 🔌 REST API

| Method   | Endpoint                    | Description                         |
| -------- | --------------------------- | ----------------------------------- |
| `GET`    | `/api/stats`                | Get repository statistics           |
| `GET`    | `/api/languages`            | Get supported programming languages |
| `GET`    | `/api/subjects`             | List all subjects                   |
| `POST`   | `/api/subjects`             | Create a new subject                |
| `DELETE` | `/api/subjects/:id`         | Delete a subject and its programs   |
| `GET`    | `/api/subjects/:id/folders` | List folders inside a subject       |
| `POST`   | `/api/subjects/:id/folders` | Create a folder                     |
| `DELETE` | `/api/folders/:id`          | Delete a folder                     |
| `GET`    | `/api/programs`             | Get programs with optional filters  |
| `GET`    | `/api/programs/:id`         | Get a specific program              |
| `POST`   | `/api/programs`             | Create a new program                |
| `PUT`    | `/api/programs/:id`         | Update a program                    |
| `DELETE` | `/api/programs/:id`         | Delete a program                    |
| `GET`    | `/api/export`               | Export the complete library as JSON |

### Program Filters

The `/api/programs` endpoint supports:

```text
?subject_id=
?folder_id=
?language=
?search=
?tag=
```

Example:

```text
/api/programs?language=python
```

---

## 📁 Project Structure

```text
Ideathon/
├── data/
│   └── database.sqlite
│
├── public/
│   ├── css/
│   │   └── style.css
│   │
│   ├── js/
│   │   ├── api.js
│   │   └── app.js
│   │
│   └── index.html
│
├── src/
│   ├── db.js
│   └── server.js
│
├── LICENSE
├── package.json
└── README.md
```

---

## 🛠️ Technology Stack

### Frontend

* HTML5
* CSS3
* Vanilla JavaScript
* Prism.js

### Backend

* Node.js
* Express.js

### Database

* SQLite

### API

* JSON REST API

---

## 🎯 Use Cases

CodeShelf can be used for:

* 📚 College programming labs
* 💻 Programming practice
* 🧑‍🎓 Student project repositories
* 🧠 Data Structures & Algorithms practice
* 🗂️ Organizing programming notes
* 👨‍🏫 Teaching programming concepts
* 🔬 Academic programming resources
* 📖 Personal coding knowledge bases

---

## 🤝 Contributing

Contributions are welcome!

1. Fork the repository.
2. Create a new branch.

```bash
git checkout -b feature/your-feature
```

3. Make your changes.
4. Commit your changes.

```bash
git commit -m "Add new feature"
```

5. Push the branch.

```bash
git push origin feature/your-feature
```

6. Open a Pull Request.

---

## 🛡️ License

This project is licensed under the **MIT License**.

You are free to use, modify, distribute, and build upon CodeShelf for educational, personal, or commercial purposes.

---

## 💻 CodeShelf

**Organize code. Learn faster. Build better.**

🌐 **Live Demo:** https://codeshelff.onrender.com/

