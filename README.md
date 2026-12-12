# Email Reply Generator

Email Reply Generator creates ready-to-send replies from incoming emails using the Google Gemini API. It includes a Spring Boot REST API, a web interface built with HTML, CSS, and JavaScript, and a Gmail Chrome extension.

![Email Reply Generator UI](images/email-reply-generator.png)

## Features

- Generate replies from pasted email content with optional tone selection (`None`, `Professional`, `Casual`, `Friendly`)
- Auto-resizing input and output textareas with bounded scrolling
- One-click copy to clipboard for generated replies
- Gmail compose toolbar integration (`AI Reply` button) via Chrome Extension Manifest V3

---

## Project Structure

```text
email-writer/
├── BackEnd/
│   └── spring-boot-api/        # Spring Boot 3.4.1 REST API (port 9811)
│       ├── src/main/java/com/email/writer/
│       │   ├── controller/     # EmailGeneratorController
│       │   ├── service/        # EmailGeneratorService
│       │   ├── dto/            # EmailRequest
│       │   └── EmailWriterSbApplication.java
│       ├── src/main/resources/application.properties
│       ├── .env.example
│       └── pom.xml
├── FrontEnd/
│   ├── web-app/                # Pure HTML, CSS, and Vanilla JS web UI
│   │   ├── index.html
│   │   ├── styles.css
│   │   └── app.js
│   └── chrome-extension/       # Manifest V3 Gmail extension ("AI Reply" button)
│       ├── manifest.json
│       ├── content.js
│       └── content.css
├── images/
│   └── email-reply-generator.png
├── serve-frontend.cjs          # Static server for FrontEnd/web-app (port 5174)
├── start-email-writer.ps1      # Starts BackEnd, FrontEnd, and opens Chrome
└── start-email-writer.bat      # Windows one-click launcher
```

---

## Tech Stack

- **BackEnd:** Java, Spring Boot (`3.4.1`), Spring Web, Spring WebFlux (`WebClient`), Lombok, Jackson, Maven Wrapper
- **Web FrontEnd:** HTML5, CSS3, Vanilla JavaScript (ES6+), Node.js static file server
- **Browser Extension:** Chrome Extension Manifest V3, Vanilla JavaScript (`MutationObserver` + `fetch`)
- **AI API:** Google Gemini REST API (`generateContent`)

---

## Prerequisites

- **Java 23+** (or compatible JDK; configured with Lombok `1.18.42`)
- **Node.js** (used by `serve-frontend.cjs` to serve `FrontEnd/web-app`)
- **Google Gemini API Key**

---

## Environment Setup

Create a `.env` file inside `BackEnd/spring-boot-api/` based on `.env.example`:

```properties
GEMINI_URL=https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=
GEMINI_KEY=your_gemini_api_key_here
```

`.env` is listed in `BackEnd/spring-boot-api/.gitignore` so your API key is not committed to Git.

---

## How to Run

### Option 1: One-Command Launch (Windows)

From the `email-writer` root directory in PowerShell:

```powershell
.\start-email-writer.bat
```

This script:
1. Starts the Spring Boot BackEnd on `http://localhost:9811`
2. Starts the Vanilla JS FrontEnd on `http://localhost:5174`
3. Opens Google Chrome at `http://localhost:5174`

### Option 2: Run Manually

**Terminal 1 — BackEnd (port `9811`):**
```powershell
cd BackEnd\spring-boot-api
.\mvnw.cmd spring-boot:run
```

**Terminal 2 — Web FrontEnd (port `5174`):**
```powershell
node serve-frontend.cjs
```

Then open `http://localhost:5174` in your browser.

### Option 3: Gmail Chrome Extension

1. Open `chrome://extensions` in Google Chrome and enable **Developer mode**.
2. Click **Load unpacked** and select `FrontEnd/chrome-extension`.
3. Open `https://mail.google.com`, open or reply to an email thread, and click the **AI Reply** button in the Gmail compose toolbar.

---

## API Reference

### `POST /api/email/generate`

**URL:** `http://localhost:9811/api/email/generate`

**Request Body (`application/json`):**
```json
{
  "emailContent": "Hi, can we move our 2 PM call to 4 PM?",
  "tone": "professional"
}
```

**Supported `tone` values:** `""` (None), `"professional"`, `"casual"`, `"friendly"`.

**Response (`200 OK`, `text/plain`):** Generated email reply text. Empty or missing `emailContent` returns `400 Bad Request`.
