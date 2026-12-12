# Email Reply Generator

## 1. Project Overview

Email Reply Generator is a college project that generates reply drafts from incoming email text using the Google Gemini API. It includes a Spring Boot backend, a web interface built with HTML, CSS, and JavaScript, and a Chrome extension for Gmail. There is no database; each request is sent directly to the Gemini REST API and the reply is returned to the user.

![Email Reply Generator UI](images/email-reply-generator.png)

## 2. Technologies Used

- **Backend:** Java (`java.version` 23 in `pom.xml`), Spring Boot `3.4.1`, Spring Web, Spring WebFlux (`WebClient`), Lombok (`1.18.42`), Jackson, Maven Wrapper (`mvnw` / `mvnw.cmd`)
- **Web Frontend:** HTML5, CSS3, JavaScript (ES6+), Node.js (`http` static file server in `serve-frontend.cjs`)
- **Browser Extension:** Chrome Extension Manifest V3, JavaScript, CSS
- **External API:** Google Gemini REST API (`generateContent`, configured for `gemini-3.5-flash-lite` in `.env.example`)
- **Launch Scripts:** PowerShell (`start-email-writer.ps1`) and Windows Batch (`start-email-writer.bat`)

## 3. Project Features

- **Web Interface (`FrontEnd/web-app`):**
  - Input textarea for pasting the original email content.
  - Optional tone dropdown (`None`, `Professional`, `Casual`, `Friendly`).
  - **Generate Reply** button that disables while empty or loading and displays a spinner during the request.
  - Error banner shown when a request fails.
  - Read-only **Generated Reply** textarea and a **Copy to Clipboard** button.
  - Both textareas start compact, resize dynamically with content up to a fixed `max-height`, and scroll internally beyond that limit.
- **Gmail Chrome Extension (`FrontEnd/chrome-extension`):**
  - Watches Gmail compose windows using a `MutationObserver` and adds an **AI Reply** button to the compose toolbar.
  - Reads email content from the page, requests a reply with a `professional` tone from the backend, and inserts it into Gmail's compose box.
- **Backend REST API (`BackEnd/spring-boot-api`):**
  - Exposes `POST /api/email/generate` with CORS enabled (`@CrossOrigin(origins = "*")`).
  - Builds a prompt from the submitted email content and optional tone, calls the Gemini API, and returns the generated reply text.

## 4. How the Project Works

1. The user enters an email in the web app (`http://localhost:5174`) and selects an optional tone, or clicks **AI Reply** inside Gmail using the Chrome extension.
2. The frontend sends a `POST` JSON request (`{ "emailContent": "...", "tone": "..." }`) to `http://localhost:9811/api/email/generate`.
3. `EmailGeneratorController` passes the `EmailRequest` DTO to `EmailGeneratorService`.
4. `EmailGeneratorService` validates the API key and email content, builds a text prompt, and sends a `POST` request via `WebClient` to the configured Gemini `generateContent` endpoint.
5. `EmailGeneratorService` extracts `candidates[0].content.parts[0].text` from the JSON response using Jackson `ObjectMapper` and returns the plain-text reply to the frontend.
6. No data is stored in a database on the backend.

## 5. Project Structure

```text
email-writer/
├── BackEnd/
│   └── spring-boot-api/
│       ├── .mvn/wrapper/
│       ├── src/
│       │   ├── main/
│       │   │   ├── java/com/email/writer/
│       │   │   │   ├── controller/EmailGeneratorController.java
│       │   │   │   ├── dto/EmailRequest.java
│       │   │   │   ├── service/EmailGeneratorService.java
│       │   │   │   └── EmailWriterSbApplication.java
│       │   │   └── resources/application.properties
│       │   └── test/
│       │       └── java/com/email/writer/EmailWriterSbApplicationTests.java
│       ├── .env.example
│       ├── .gitattributes
│       ├── .gitignore
│       ├── mvnw
│       ├── mvnw.cmd
│       └── pom.xml
├── FrontEnd/
│   ├── chrome-extension/
│   │   ├── content.css
│   │   ├── content.js
│   │   └── manifest.json
│   └── web-app/
│       ├── app.js
│       ├── index.html
│       └── styles.css
├── images/
│   └── email-reply-generator.png
├── serve-frontend.cjs
├── start-email-writer.bat
└── start-email-writer.ps1
```

## 6. Installation and Setup

### Prerequisites

- Java (configured for Java 23 in `pom.xml`, compiled and tested on JDK 25)
- Node.js
- A Google Gemini API key
- Google Chrome (for the web app and optional Gmail extension)

### Setup Steps

1. Clone or open the repository directory (`email-writer/`).
2. Configure the `.env` file as described below.
3. No `npm install` step is required for the web frontend because it uses plain HTML, CSS, JavaScript, and Node's built-in `http`, `fs`, and `path` modules.

## 7. Environment Configuration

Create `BackEnd/spring-boot-api/.env` based on `BackEnd/spring-boot-api/.env.example`:

```properties
GEMINI_URL=https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=
GEMINI_KEY=your_gemini_api_key_here
```

`BackEnd/spring-boot-api/src/main/resources/application.properties` loads `.env` using `spring.config.import` and binds `gemini.api.url` and `gemini.api.key`. `.env` is listed in `BackEnd/spring-boot-api/.gitignore` so the API key is not committed to Git.

## 8. How to Run the Project

### Option 1: Windows One-Click / PowerShell Launcher

From the `email-writer` root directory in PowerShell:

```powershell
.\start-email-writer.bat
```

This runs `start-email-writer.ps1`, which starts the backend on port `9811`, starts `serve-frontend.cjs` on port `5174`, waits for both ports to respond, and opens `http://localhost:5174` in Google Chrome.

### Option 2: Run Backend and Web Frontend Manually

**Terminal 1 — Backend (port `9811`):**
```powershell
cd BackEnd\spring-boot-api
.\mvnw.cmd spring-boot:run
```

**Terminal 2 — Web Frontend (port `5174`):**
```powershell
node serve-frontend.cjs
```

Open `http://localhost:5174` in your browser.

### Option 3: Load the Gmail Chrome Extension

1. Open `chrome://extensions` in Google Chrome and enable **Developer mode**.
2. Click **Load unpacked** and select `FrontEnd/chrome-extension`.
3. Open Gmail (`https://mail.google.com`) while the backend is running on port `9811`, open a compose or reply box, and click **AI Reply**.

## 9. Changes Made in This Project

The core backend flow, prompt structure, and Gmail extension structure are based on the starter project, with the following updates made in this repository:

- **Project and Package Organization:** Separated the project into `BackEnd/` and `FrontEnd/` directories, and placed the Spring Boot classes into `controller/`, `service/`, and `dto/` packages.
- **Web Interface (`FrontEnd/web-app`):** Implemented the web UI in plain HTML, CSS, and JavaScript (`index.html`, `styles.css`, `app.js`), including dynamic `scrollHeight`-based textarea resizing with `max-height` scroll limits and a clipboard copy fallback.
- **API and Environment Configuration:** Added `.env` loading via `spring.config.import` in `application.properties`, added `.env.example` and `.env` ignore rules in `.gitignore`, updated `lombok.version` in `pom.xml` to `1.18.42` for JDK 25 compatibility, and changed the backend port to `9811` across the backend, web app, and Chrome extension.
- **Validation and Bug Fixes:** Added empty-input and API-key checks in `EmailGeneratorService`, added an `@ExceptionHandler(IllegalArgumentException.class)` returning `400 Bad Request` in `EmailGeneratorController`, fixed the selector loop early-return bugs and duplicate-click guard in `FrontEnd/chrome-extension/content.js`, and fixed typos in `manifest.json` and prompt text.
- **Local Startup Tooling:** Added `serve-frontend.cjs` (serves `FrontEnd/web-app` on port `5174` and returns `204` for `/favicon.ico`) and `start-email-writer.ps1` / `start-email-writer.bat`.

## 10. Additional Information

- **API Endpoint:** `POST http://localhost:9811/api/email/generate` accepts `{ "emailContent": "...", "tone": "..." }` (`application/json`) and returns `200 OK` (`text/plain`), or `400 Bad Request` if `emailContent` is missing or blank.
- **Limitations:**
  - The backend depends on an external Google Gemini API key and internet access; requests fail if `GEMINI_KEY` is missing or invalid.
  - There is no user authentication, database persistence, or request history.
  - The Gmail Chrome extension uses DOM selectors (`content.js`) that depend on Gmail's current page structure and hardcodes `"tone": "professional"`.
