# Email Reply Generator

A college project that generates email replies from incoming email text using the Google Gemini API. It consists of a Spring Boot backend, a web interface built with HTML, CSS, and JavaScript, and a Chrome extension for Gmail. There is no database; all requests are processed directly through the Gemini REST API.

![Email Reply Generator UI](images/email-reply-generator.png)

## What It Does

- **Web App (`FrontEnd/web-app`):** Paste an email, optionally select a tone (`None`, `Professional`, `Casual`, or `Friendly`), and send it to the backend to get a reply. Both textareas start small, resize as text is added up to a fixed height limit, and scroll internally after that. Includes a **Copy to Clipboard** button.
- **Gmail Chrome Extension (`FrontEnd/chrome-extension`):** Adds an **AI Reply** button to Gmail's compose toolbar. Clicking it reads the email content on the page, requests a reply with a `professional` tone from the local backend, and inserts the text into Gmail's compose box.
- **Spring Boot Backend (`BackEnd/spring-boot-api`):** Exposes a `POST /api/email/generate` endpoint that builds a prompt from the email text and tone, calls the Google Gemini `generateContent` API using `WebClient`, and returns the reply text.

## Technologies Used

- **Backend:** Java, Spring Boot `3.4.1`, Spring Web, Spring WebFlux (`WebClient`), Lombok (`1.18.42`), Jackson, Maven Wrapper
- **Web Frontend:** HTML, CSS, JavaScript (ES6+), Node.js (`http` static server)
- **Browser Extension:** Chrome Extension Manifest V3, JavaScript
- **External API:** Google Gemini REST API (`gemini-3.5-flash-lite`)

## Changes Made in This Project

Starting from the base Spring Boot and Gmail extension structure, the following updates were made:

- Organized the repository into `BackEnd/` and `FrontEnd/` folders, and moved the Java classes into `controller`, `service`, and `dto` packages.
- Built the web interface in plain HTML, CSS, and JavaScript (`FrontEnd/web-app`) and updated both textareas to resize based on content height with a `max-height` scroll limit.
- Integrated the Google Gemini API configuration using `.env` (`spring.config.import`) and added `.env` to `.gitignore`.
- Changed the backend server port to `9811` and updated the frontend and extension request URLs to match.
- Added basic validation for empty requests in `EmailGeneratorService` and `EmailGeneratorController`, and fixed the selector fallback loops and button click guard in `FrontEnd/chrome-extension/content.js`.
- Added `serve-frontend.cjs` (serves `FrontEnd/web-app` on port `5174`) and Windows scripts (`start-email-writer.ps1`, `start-email-writer.bat`) to start both servers and open Chrome.

## Project Structure

```text
email-writer/
├── BackEnd/
│   └── spring-boot-api/
│       ├── src/main/java/com/email/writer/
│       │   ├── controller/EmailGeneratorController.java
│       │   ├── service/EmailGeneratorService.java
│       │   ├── dto/EmailRequest.java
│       │   └── EmailWriterSbApplication.java
│       ├── src/main/resources/application.properties
│       ├── .env.example
│       └── pom.xml
├── FrontEnd/
│   ├── web-app/
│   │   ├── index.html
│   │   ├── styles.css
│   │   └── app.js
│   └── chrome-extension/
│       ├── manifest.json
│       ├── content.js
│       └── content.css
├── images/
│   └── email-reply-generator.png
├── serve-frontend.cjs
├── start-email-writer.ps1
└── start-email-writer.bat
```

## Setup and Running

### Prerequisites

- Java (configured for Java 23 in `pom.xml`, tested with JDK 25)
- Node.js
- A Google Gemini API key

### 1. Configure Environment Variables

Create `BackEnd/spring-boot-api/.env` using `BackEnd/spring-boot-api/.env.example` as a template:

```properties
GEMINI_URL=https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=
GEMINI_KEY=your_gemini_api_key_here
```

### 2. Run on Windows (Launcher Script)

From the `email-writer` folder in PowerShell:

```powershell
.\start-email-writer.bat
```

This starts the backend on port `9811`, starts the frontend server on port `5174`, and opens `http://localhost:5174` in Chrome.

### 3. Run Manually

**Start the backend (port `9811`):**
```powershell
cd BackEnd\spring-boot-api
.\mvnw.cmd spring-boot:run
```

**Start the web frontend (port `5174`):**
```powershell
node serve-frontend.cjs
```

Open `http://localhost:5174` in your browser.

### 4. Load the Chrome Extension (Optional)

1. Open `chrome://extensions` in Chrome and turn on **Developer mode**.
2. Click **Load unpacked** and select `FrontEnd/chrome-extension`.
3. Open Gmail (`https://mail.google.com`) and click **AI Reply** inside the compose toolbar while the backend is running.

## API Endpoint

- **Method & URL:** `POST http://localhost:9811/api/email/generate`
- **Request Body (`application/json`):**
  ```json
  {
    "emailContent": "Hi, can we move our 2 PM call to 4 PM?",
    "tone": "professional"
  }
  ```
- **Response:** Plain text reply (`200 OK`), or `400 Bad Request` if `emailContent` is missing or empty.
