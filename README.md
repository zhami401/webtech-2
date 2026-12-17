# Assignment 1 - Songs REST API

**Student:** Kharagussova Zhamilya  
**Group:** SE-2535  
**Last digit of student ID:** 7  
**Variant:** 7 - Songs  
**Course:** Web Technologies 2 (Back End)

## Overview

This API manages songs and stores records in `data/songs.json`. It uses Node.js built-in modules, without Express or runtime dependencies.

## Install and run

Requires Node.js 22 or later and npm.

```bash
npm install
npm start
```

Open http://localhost:3000 to see the API information. To automatically restart after code changes:

```bash
npm run dev
```

The default port is 3000. Set the PORT environment variable to change it.

## API endpoints

Run the examples in Bash or Git Bash. Use an existing record ID instead of ID, or copy the ID returned by POST.

| Method | Path | Purpose | curl example |
| --- | --- | --- | --- |
| GET | / | API information | `curl http://localhost:3000/` |
| GET | /api/songs | All records | `curl http://localhost:3000/api/songs` |
| GET | /api/songs?artist=value | Filter records | `curl "http://localhost:3000/api/songs?artist=Harry%20Styles"` |
| GET | /api/songs/:id | Get one record | `curl http://localhost:3000/api/songs/ID` |
| POST | /api/songs | Create | `curl -X POST http://localhost:3000/api/songs -H "Content-Type: application/json" -d '{"title":"As It Was","artist":"Harry Styles","genre":"Pop","durationSec":167}'` |
| PUT | /api/songs/:id | Replace | `curl -X PUT http://localhost:3000/api/songs/ID -H "Content-Type: application/json" -d '{"title":"As It Was","artist":"Harry Styles"}'` |
| PATCH | /api/songs/:id | Update selected fields | `curl -X PATCH http://localhost:3000/api/songs/ID -H "Content-Type: application/json" -d '{"title":"As It Was (updated)"}'` |
| DELETE | /api/songs/:id | Remove | `curl -X DELETE http://localhost:3000/api/songs/ID` |

## Validation and responses

POST and PUT validate all required fields and any optional fields that are sent. PATCH validates only provided fields. Unknown fields are ignored. The server creates the UUID and timestamps. PUT replaces the editable fields; PATCH preserves omitted fields.

GET and successful updates return 200, POST returns 201 with Location, DELETE returns 204 with an empty body. Invalid requests return 400, missing resources 404, unsupported methods 405 with Allow, and internal errors 500. All JSON responses use the same response structure.

## Files

- `src/server.js`: HTTP server, request logging and top-level error handling.
- `src/router.js`: URL parsing and manual routing.
- `src/handlers.js`: request handlers for CRUD and filtering.
- `src/storage.js`: asynchronous file operations.
- `src/validate.js`: field validation.
- `src/utils.js`: JSON body parsing and responses.
- `src/config.js`: resource-specific settings and rules.

## Postman tests

Import `postman/assignment1.postman_collection.json`. Start the server first and run requests in order. The collection tests all seven endpoints, filtering and four error cases. POST saves the new record ID in a collection variable for the next requests. DELETE removes only the newly created test record.

## AI usage statement

ChatGPT was used to help interpret the assignment, generate the initial Node.js implementation, create the sample data and Postman collection, and prepare documentation and test cases. Review the source code and run the tests before submission and defense.
