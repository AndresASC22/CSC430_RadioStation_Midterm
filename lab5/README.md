# Waveform Radio — CSC430 Lab 5

**Design and Develop a Web Service Component**

This project is a Lab 5 extension of the original Waveform Radio website developed for CSC430.

The purpose of this lab is to demonstrate a REST web service that performs database-backed business functions and communicates with a separate web application.

## 1. Project Overview

Lab 5 consists of two separate projects within the same parent directory:

- **`web_service/`** — An independent Node.js REST API that uses SQLite for database persistence.
- **`web_app/`** — A browser-based presentation application that consumes the REST API using JavaScript `fetch()` requests.

The web service supports two primary business functions:

1. **Radio schedule retrieval:** Retrieves radio show information stored in SQLite.
2. **Song request submission:** Validates and saves listener messages and song requests to SQLite.

This is a separate Lab 5 implementation based on the team's earlier Waveform Radio MVP.

**Important:** This project uses SQLite for reproducible, local database-backed testing. It does not include the separate MySQL user authentication and administrator system developed for the midterm project. Registration and login are not part of this Lab 5 implementation.

## 2. System Requirements

Before running the project, ensure the following are installed:

- Node.js **22.13 or newer** (Node.js 24 or 26 recommended)
- A modern web browser (Chrome, Firefox, or Edge)
- Visual Studio Code or another code editor (recommended)

No additional npm packages are required.

The project uses Node.js's built-in `node:sqlite` module. Certain Node.js 22 versions may display an experimental warning when using SQLite.

Internet access is only needed for external services such as the embedded iHeartRadio player.

## 3. Project Structure

```text
lab5/
├── README.md
├── REVIEW_GUIDE.md
├── .gitignore
│
├── web_app/
│   ├── server.js
│   └── public/
│       ├── index.html
│       ├── styles.css
│       └── app.js
│
├── web_service/
│   └── server.js
│
├── tests/
│   └── integration.test.js
│
├── evidence/
│   └── [Screenshots and test results]
│
└── docs/
    └── CSC430_Lab5_Waveform_Web_Service_Report.docx
```

The SQLite database is generated automatically during execution and is not included in the repository.

## 4. Running the Application (Windows)

The web application and web service must run simultaneously.

**Important:** Open both terminals inside the `lab5/` directory, not the main Waveform Radio project directory.

### Terminal 1 — Start the REST API

Open Command Prompt or the VS Code terminal inside `lab5/`.

Run:

```cmd
cd web_service
node server.js
```

The REST service will start at:

http://localhost:8081

Keep this terminal running.

### Terminal 2 — Start the Web Application

Open a second terminal, starting inside `lab5/`.

Run:

```cmd
cd web_app
node server.js
```

The web application will start at:

http://localhost:3000

Keep this terminal running.

### Open the Website

Open your web browser and visit:

**http://localhost:3000**

The website should display the Waveform Radio homepage, including radio schedules, host information, announcements, and the song request form.

The web application communicates with the REST service to retrieve and submit database-backed information.

**Note:** If port 3000 is already in use, stop any previously running Waveform Radio server before starting the Lab 5 application.

## 5. REST API Endpoints

The REST web service runs at `http://localhost:8081`.

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/shows` | Retrieves radio shows stored in SQLite |
| GET | `/api/content` | Returns show schedules, hosts, and announcements |
| POST | `/api/requests` | Validates and stores a contact message or song request |

### GET /api/shows

Request:

```http
GET http://localhost:8081/api/shows
```

Returns JSON containing the radio shows stored in the database.

### GET /api/content

Request:

```http
GET http://localhost:8081/api/content
```

Returns show schedules from SQLite, along with the original sample host biographies and station announcements.

### POST /api/requests

Request:

```http
POST http://localhost:8081/api/requests
Content-Type: application/json
```

Example JSON body:

```json
{
  "name": "Test Listener",
  "email": "test@example.com",
  "type": "song request",
  "message": "Please play a test track"
}
```

Accepted request types are `message` and `song request`.

A valid submission returns HTTP `201` with a confirmation and newly generated record ID.

Invalid submissions return HTTP `400` with an error message.

The API validates required fields, email formatting, and message length before storing a request.

## 6. Database Information

Lab 5 uses **SQLite**, a lightweight relational database, for local data storage.

The database contains two tables:

| Table | Purpose |
|---|---|
| `shows` | Stores radio show schedules |
| `song_requests` | Stores submitted listener messages and song requests |

### Automatic Database Creation

When the REST service starts, it automatically initializes the database:

```text
lab5/web_service/waveform.sqlite
```

If the database is new, the service creates the necessary tables and seeds four sample radio shows.

Each teammate or reviewing team will have their own local SQLite database when running the application.

The database is not downloaded from GitHub.

### SQLite Generated Files

Depending on SQLite's operating mode, additional files may appear:

```text
waveform.sqlite
waveform.sqlite-wal
waveform.sqlite-shm
```

These are local database files and should not be committed to Git.

The `lab5/.gitignore` file includes:

```gitignore
web_service/*.sqlite
web_service/*.sqlite-shm
web_service/*.sqlite-wal
node_modules/
.env
```

Do not upload database files containing personal information, passwords, or private test data.

### Verifying Database Persistence

After submitting a test song request, navigate to `lab5/web_service/` and run:

```cmd
node -e "const {DatabaseSync}=require('node:sqlite'); const db=new DatabaseSync('waveform.sqlite',{readOnly:true}); console.table(db.prepare('SELECT id,name,email,type,message FROM song_requests').all()); db.close();"
```

The submitted request should appear in the output.

This verifies that the REST service successfully saved the record in SQLite.

## 7. Running Automated Tests

The project includes six automated integration tests.

From the **`lab5/` directory**, run:

```cmd
node --test tests\integration.test.js
```

The tests verify:

1. `GET /api/shows` returns four seeded radio shows.
2. `GET /api/content` returns database-backed schedule information.
3. `POST /api/requests` successfully saves a record in SQLite.
4. Invalid email addresses are rejected.
5. Malformed JSON requests are rejected.
6. Unknown API endpoints return HTTP `404`.

**Expected result: 6 tests passed, 0 failed.**

The automated tests use a separate temporary SQLite database, so they do not require the manually started website or REST service.

## 8. Manual Testing Checklist

The following checklist is intended for team members and external reviewers.

### Application Startup

- [ ] Confirm Node.js 22.13 or newer is installed.
- [ ] Start the REST API on port 8081.
- [ ] Start the web application on port 3000.
- [ ] Open `http://localhost:3000` successfully.

### Schedule Retrieval

- [ ] Confirm the homepage displays four sample radio shows.
- [ ] Open `http://localhost:8081/api/shows`.
- [ ] Confirm the endpoint returns radio show data in JSON format.
- [ ] Open `http://localhost:8081/api/content`.
- [ ] Confirm the response includes shows, hosts, and announcements.

### Song Request Submission

- [ ] Enter a valid name, email, and song request.
- [ ] Submit the form successfully.
- [ ] Confirm a success message appears on the website.
- [ ] Verify the submitted request exists in SQLite.
- [ ] Confirm invalid requests are rejected by the API.

### Automated Testing

- [ ] Run `node --test tests\integration.test.js`.
- [ ] Confirm all six automated tests pass.
- [ ] Record any errors, unexpected behavior, or reproducibility issues.

## 9. Screenshot Evidence

The `evidence/` directory contains screenshots and test output demonstrating:

- Radio schedules displayed in the web application.
- Successful song request submission.
- JSON returned by the REST API.
- Automated integration test results.

The screenshots were originally captured using an offline browser preview that bridged `fetch()` calls to the running localhost REST service because the capture environment restricted direct localhost navigation.

The API endpoints and SQLite database operations were also verified independently using automated integration tests.

Reviewers are encouraged to run the project locally to reproduce these results.

The embedded iHeartRadio player is an external service and is outside the scope of the six API integration tests.

## 10. Troubleshooting

### Port 3000 Already in Use

If you encounter:

```text
Error: listen EADDRINUSE
```

Another application is already using the port.

Stop any previously running server with `Ctrl + C`, then restart the Lab 5 web application.

### SQLite Database Cannot Be Found

Make sure the REST service has been started at least once.

The database is created in:

```text
lab5/web_service/waveform.sqlite
```

When running database queries, ensure your terminal is inside the correct directory.

### Website Does Not Display the Schedule

Verify that both applications are running:

- Web application: `http://localhost:3000`
- REST API: `http://localhost:8081`

The website depends on the REST service for database-backed schedule information.

### Tests Do Not Run

Verify your Node.js version:

```cmd
node -v
```

Make sure it is 22.13 or newer and that the test command is executed from the `lab5/` directory.

## 11. External Team Testing and Review

This project is provided for independent testing by another CSC430 team.

Reviewers should evaluate:

- Whether the project starts successfully following the documentation.
- Whether the REST API returns the expected schedule information.
- Whether the website correctly consumes the API.
- Whether song requests are validated and stored.
- Whether invalid requests are rejected appropriately.
- Whether all automated tests pass.

Please document any bugs, setup difficulties, or unexpected behavior.

Additional review instructions are available in:

**`REVIEW_GUIDE.md`**

## 12. Original Project Reference

The original Waveform Radio repository is available at:

https://github.com/AndresASC22/CSC430_RadioStation_Midterm

This Lab 5 extension is maintained separately from the project's MySQL authentication and administrator features.

## 13. Conclusion

Waveform Radio Lab 5 demonstrates a functioning REST web service with two database-backed business functions: retrieving radio schedules and saving song requests.

The project uses a separate Node.js web application to consume the REST API, SQLite for persistent data storage, and automated integration tests to verify functionality.

The provided source code, documentation, screenshots, and testing instructions allow another development team to reproduce and evaluate the implementation.