# Week 2 LMS API Manual Testing Guide

This guide covers the Users, Courses, and Categories APIs currently implemented in this project. It is based on the controllers, DTOs, services, global validation pipe, exception filter, and demo guard in the application.

## Prerequisites and startup

- Node.js and npm installed.
- Dependencies installed from the project directory with `npm install`.
- The project directory is `D:\NestJs\app-nest`.

Start the development server from that directory:

```powershell
npm run start:dev
```

The default application URL is `http://localhost:3000`. The Swagger UI is at:

```text
http://localhost:3000/api-docs
```

The app listens on the `PORT` environment variable when set, otherwise on port 3000. If you use a different port, replace `3000` in the URLs below.

All user, course, and category records are stored in memory. Data changes can be lost when the application restarts. Users start with an empty record list; courses and categories start with seeded records.

## Using Swagger UI

1. Open `http://localhost:3000/api-docs`.
2. Expand the **Users**, **Courses**, or **Categories** tag.
3. Expand an operation and select **Try it out**.
4. Enter path or query parameters where shown.
5. For an operation with a request body, edit the example JSON in the request body box.
6. For protected course operations, set the `x-authenticated` header to `true`.
7. Select **Execute**. Review the response status and response body below the operation.

For requests with JSON bodies, use `Content-Type: application/json`. Swagger sets this for JSON request bodies automatically.

## Authentication note

`POST /courses` and `DELETE /courses/{id}` require the header `x-authenticated: true`. The current `AuthGuard` is a demo check that compares this header to the string `true`. It does not verify a real user, session, permissions, or token. This is not JWT authentication or production-grade security.

The other Users, Courses, and Categories routes do not use this guard.

## Endpoint reference

### Users

Every Users response passes through the `LoggingInterceptor`. Successful values are wrapped as:

```json
{
  "data": "<the controller/service result>",
  "message": "after controller transfromation using intervceptor"
}
```

| Method | URL | Parameters | Success status and response |
|---|---|---|---|
| GET | `/users` | None | **200**; `data` is the sample string `Meghana, Asha, Reyan`. |
| GET | `/users/message` | None | **200**; `data` is `Hello Greetings`. |
| GET | `/users/pagination?page=1&limit=3` | Query: `page` (required by the handler); `limit` (defaults to `3`) | **200**; `data` is a page/limit string. |
| POST | `/users` | JSON body below | **201**; `data` contains the service success object and user list. |
| GET | `/users/data` | None | **200**; `data` contains `{ success, message, data }` for the stored users. |
| GET | `/users/{id}` | `id`: positive integer | **200** if the user exists in the in-memory user records. |
| PATCH | `/users/{id}` | `id`: positive integer; JSON body below | **200**; `data` contains the update result. |
| PUT | `/users/{id}` | `id`: positive integer; JSON body below | **200**; `data` contains the replacement result. |
| DELETE | `/users/{id}` | `id`: positive integer | **200**; `data` contains the delete result and remaining user records. |
| GET | `/users/active/{active}` | `active`: `true` or `false` | **200**; `data` contains the parsed boolean and its type. |
| GET | `/users/name/{name}` | `name`: text | **200**; `data` is the uppercased name. |

`GET /users/{id}`, `PATCH /users/{id}`, `PUT /users/{id}`, and `DELETE /users/{id}` require a user created through `POST /users`; the sample names from `GET /users` are not stored user records.

Examples of successful results inside the interceptor wrapper:

| Request | `data` value |
|---|---|
| `GET /users` | `"Meghana, Asha, Reyan"` |
| `GET /users/message` | `"Hello Greetings"` |
| `GET /users/pagination?page=1&limit=3` | `"Page Number: 1, Limit: 3"` |
| `GET /users/active/true` | `{ "active": true, "typeof": "boolean" }` |
| `GET /users/name/asha` | `"ASHA"` |

For `GET /users/data`, `POST /users`, `PATCH /users/{id}`, `PUT /users/{id}`, and `DELETE /users/{id}`, the `data` value is the service result. For example, a successful user lookup is:

```json
{
  "data": {
    "id": 101,
    "name": "Asha Rao",
    "email": "asha@example.com",
    "age": 23,
    "city": "Bengaluru"
  },
  "message": "after controller transfromation using intervceptor"
}
```

#### Create user

`POST /users` requires `id`, `name`, `email`, and `age`. `city` is optional. The user ID is supplied in the body.

```json
{
  "id": 101,
  "name": "Asha Rao",
  "email": "asha@example.com",
  "age": 23,
  "city": "Bengaluru"
}
```

Example success response (**201**):

```json
{
  "data": {
    "success": true,
    "message": "User created successfully",
    "data": [
      {
        "id": 101,
        "name": "Asha Rao",
        "email": "asha@example.com",
        "age": 23,
        "city": "Bengaluru"
      }
    ]
  },
  "message": "after controller transfromation using intervceptor"
}
```

The actual `data` array includes all users created since this process started.

#### Partially update a user

`PATCH /users/101` accepts optional `name`, `email`, `age`, and `city` fields. The ID is in the URL and cannot be set through this DTO.

```json
{
  "city": "Mysuru"
}
```

#### Replace a user

`PUT /users/101` requires `name`, `email`, and `age`; `city` is optional. Do not include `id` in the body.

```json
{
  "name": "Asha Rao",
  "email": "asha@example.com",
  "age": 24,
  "city": "Mysuru"
}
```

#### User route examples

```text
GET http://localhost:3000/users/pagination?page=1&limit=3
GET http://localhost:3000/users/101
GET http://localhost:3000/users/active/true
GET http://localhost:3000/users/name/asha
```

### Courses

The app seeds courses with IDs 1, 2, and 3. Course IDs for new records are generated by the server. `categoryId` must identify an existing category.

| Method | URL | Parameters / headers | Success status and response |
|---|---|---|---|
| POST | `/courses` | Header `x-authenticated: true`; JSON body below | **201**; one created course object with a generated `id`. |
| GET | `/courses` | None | **200**; array of course objects. |
| GET | `/courses/{id}` | `id`: positive integer | **200**; the matching course object. |
| PATCH | `/courses/{id}` | `id`: positive integer; JSON body below | **200**; updated course object, retaining unspecified fields and the route ID. |
| DELETE | `/courses/{id}` | `id`: positive integer; header `x-authenticated: true` | **200**; deleted course object. |

Course objects have `id`, `title`, `description`, `duration`, and `categoryId` fields.

#### Create course

```json
{
  "title": "NestJS Fundamentals",
  "description": "Learn the fundamentals of NestJS",
  "duration": 12,
  "categoryId": 1
}
```

Example success response (**201**):

```json
{
  "id": 4,
  "title": "NestJS Fundamentals",
  "description": "Learn the fundamentals of NestJS",
  "duration": 12,
  "categoryId": 1
}
```

The generated ID depends on the current in-memory course records. Use the ID returned by the server in later requests.

#### Partially update a course

`PATCH /courses/4` accepts any non-empty subset of the editable fields. `id` is not an accepted DTO field.

```json
{
  "description": "Updated course description",
  "duration": 15
}
```

The `categoryId`, if supplied, must identify an existing category. An invalid category ID returns **400** without changing the course. An empty PATCH body also returns **400**.

#### Protected course request examples

```text
POST http://localhost:3000/courses
DELETE http://localhost:3000/courses/4
```

For either request, include:

```text
x-authenticated: true
```

### Categories

The app seeds category IDs 1 and 2. New category IDs are generated by the server. A category cannot be deleted while one or more courses reference it.

| Method | URL | Parameters | Success status and response |
|---|---|---|---|
| POST | `/categories` | JSON body below | **201**; created category object with a generated `id`. |
| GET | `/categories` | None | **200**; array of category objects. |
| GET | `/categories/{id}` | `id`: positive integer | **200**; the matching category object. |
| PATCH | `/categories/{id}` | `id`: positive integer; JSON body below | **200**; updated category object. |
| DELETE | `/categories/{id}` | `id`: positive integer | **200**; deleted category object, if no course references it. |

Category objects have `id`, `name`, and `description` fields.

#### Create category

```json
{
  "name": "Manual Test Category",
  "description": "A category created while following the Week 2 guide"
}
```

Example success response (**201**):

```json
{
  "id": 3,
  "name": "Manual Test Category",
  "description": "A category created while following the Week 2 guide"
}
```

The category ID is server-generated. Do not send `id` in create or update bodies.

#### Partially update a category

```json
{
  "description": "Updated category description"
}
```

The update DTO permits partial updates; an empty PATCH body is rejected with **400**.

## Negative tests and error responses

The global validation pipe rejects invalid DTO fields and unknown properties. Route IDs must be positive integers. Missing records return 404. An invalid course category ID returns 400. Deleting a category referenced by a course returns 409.

| Test | Example request | Expected status |
|---|---|---:|
| Invalid user ID | `GET /users/0` | 400 |
| User record does not exist | `GET /users/999` | 404 |
| Missing required user fields | `POST /users` with `{}` | 400 |
| Invalid course ID | `GET /courses/1.5` | 400 |
| Course record does not exist | `GET /courses/999` | 404 |
| Invalid course category | `POST /courses` with an unknown `categoryId` and the auth header | 400 |
| Empty course PATCH | `PATCH /courses/1` with `{}` | 400 |
| Category record does not exist | `GET /categories/999` | 404 |
| Empty category PATCH | `PATCH /categories/1` with `{}` | 400 |
| Delete a referenced category | `DELETE /categories/1` while seeded courses still use it | 409 |
| Missing guard header | `POST /courses` or `DELETE /courses/{id}` without the header | 401 |

Errors use this response structure:

```json
{
  "success": false,
  "statusCode": 400,
  "message": [
    "title should not be empty"
  ],
  "error": "Bad Request",
  "timestamp": "2026-12-18T10:00:00.000Z",
  "path": "/courses"
}
```

For a missing course, the `message` is a string:

```json
{
  "success": false,
  "statusCode": 404,
  "message": "Course with ID 999 not found",
  "error": "Not Found",
  "timestamp": "2026-12-18T10:00:00.000Z",
  "path": "/courses/999"
}
```

A category in use returns **409 Conflict** with a message such as `Category with ID 1 is assigned to one or more courses`. The timestamp varies per response. The `message` field can be a string or an array of validation messages.

Example category-in-use response (**409**):

```json
{
  "success": false,
  "statusCode": 409,
  "message": "Category with ID 3 is assigned to one or more courses",
  "error": "Conflict",
  "timestamp": "2026-12-18T10:00:00.000Z",
  "path": "/categories/3"
}
```

Calling a protected course endpoint without its header returns **401**:

```json
{
  "success": false,
  "statusCode": 401,
  "message": "You are not authorized Please login",
  "error": "Unauthorized",
  "timestamp": "2026-12-18T10:00:00.000Z",
  "path": "/courses"
}
```

Unexpected server errors use the same envelope with status **500** and a generic client message. The application does not expose the internal exception text or stack trace in that response.

## Recommended end-to-end testing sequence

Run these steps in one application session so the in-memory IDs and relationship state remain available:

1. **Fetch categories:** `GET /categories`. Note the seeded category IDs 1 and 2.
2. **Create a category:** `POST /categories` with the example above. Record the returned category ID (normally 3 in a fresh process).
3. **Create a course in that category:** `POST /courses` with the required `x-authenticated: true` header and the returned category ID as `categoryId`. Record the generated course ID.
4. **Verify the relationship:** `GET /courses/{courseId}` and confirm its `categoryId` matches the new category ID.
5. **Partially update the course:** `PATCH /courses/{courseId}` with only a new title or description. Confirm other fields and `categoryId` are unchanged.
6. **Try an invalid category:** attempt `POST /courses` or `PATCH /courses/{courseId}` using a nonexistent `categoryId`, such as `99999`. Expect **400**; for PATCH, fetch the course again and confirm it was not changed.
7. **Try to delete the referenced category:** `DELETE /categories/{categoryId}`. Expect **409** while the course still uses it.
8. **Delete the course:** `DELETE /courses/{courseId}` with `x-authenticated: true`.
9. **Delete the category:** retry `DELETE /categories/{categoryId}`. Expect **200**.
10. **Confirm deletion:** `GET /categories/{categoryId}` should return **404**.

You can test Users separately: create a user with `POST /users`, then fetch it, PATCH or PUT it, fetch it again, and DELETE it. Use the same user ID throughout that sequence.

## Manual testing checklist

- [ ] Application starts from `app-nest` with `npm run start:dev`.
- [ ] `http://localhost:3000/api-docs` opens and shows Users, Courses, and Categories.
- [ ] Users endpoints show the correct methods, paths, query/path parameters, and request bodies.
- [ ] Courses POST and DELETE requests include `x-authenticated: true`.
- [ ] Course creation uses an existing category ID and receives a generated course ID.
- [ ] Course PATCH preserves fields that are not in the patch.
- [ ] Invalid course category IDs return 400 and do not mutate the course.
- [ ] Category POST returns a generated category ID; client-supplied IDs are rejected.
- [ ] Category PATCH changes only supplied fields.
- [ ] Deleting a category in use returns 409 and leaves it available.
- [ ] Deleting the course allows the category to be deleted afterward.
- [ ] Invalid IDs and missing records return the expected 400 or 404 responses.
- [ ] Error responses include `success`, `statusCode`, `message`, `error`, `timestamp`, and `path`.
- [ ] Remember that all API data is in memory and resets when the server restarts.
