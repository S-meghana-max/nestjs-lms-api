# LMS API

A NestJS-based REST API for managing Users, Courses, and Categories. Records are stored in memory for this project demo.

## Features

- CRUD endpoints for users, courses, and categories
- DTO-based request validation with `class-validator` and a global `ValidationPipe`
- Request logging middleware, a demo guard, and a response interceptor
- Centralized HTTP and unexpected-error responses
- Swagger/OpenAPI documentation
- Unit and end-to-end tests

## Tech stack

NestJS 12, TypeScript, Node.js, Express, `class-validator`, `class-transformer`, `@nestjs/config`, `@nestjs/swagger`, Vitest, and Supertest.

## Run locally

Prerequisites: Node.js and npm.

Clone the repository using its URL from your Git hosting service. This checkout does not have a Git remote configured, so replace the placeholders below with the repository URL and folder name:

```bash
git clone <repository-url>
cd <repository-folder>
```

Install dependencies and start the development server from the project root:

```bash
npm install
npm run start:dev
```

The default application URL is `http://localhost:3000`. No additional environment variables are required for the default local setup. The app uses `PORT` when set, otherwise it listens on port `3000`. Configuration files are loaded through `ConfigModule` using `NODE_ENV` and `.env`.

## Swagger documentation

Open [http://localhost:3000/api-docs](http://localhost:3000/api-docs) while the server is running. Expand a resource tag, select an operation, choose **Try it out**, provide any parameters or JSON body, and select **Execute** to inspect the response.

`POST /courses` and `DELETE /courses/{id}` require the header `x-authenticated: true`. This is a demo header check, not real authentication.

For step-by-step requests and examples, see the [API manual testing guide](WEEK2_API_TESTING_GUIDE.md).

## Tests and build

Run these commands from the project root:

```bash
# Unit tests
npm test

# End-to-end tests
npm run test:e2e

# TypeScript/NestJS build
npm run build
```

## Data storage

Users, Courses, and Categories are stored in memory. Changes are lost when the application restarts.
