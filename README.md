Adaptive Testing LMS – Backend (NestJS + MongoDB)

This project implements an Adaptive Assessment System similar to GRE/GMAT-style computer-adaptive testing.
The system dynamically adjusts question difficulty based on the learner’s performance.

🚀 Features
🔐 Authentication

JWT-based login & register

Admin role support

Protected routes using guards

🧠 Adaptive Test Algorithm

Starts at difficulty 5

Correct answer → increases difficulty

Wrong answer → decreases difficulty

Test ends when:

20 questions attempted

Incorrect at difficulty 1

3 consecutive correct answers at difficulty 10

🧪 Unit Tests (Jest)

Covers all adaptive logic cases

Fully mocked Mongoose models

Includes edge cases and termination rules

🛠 Admin & User Endpoints

View user results

Start/continue tests

Submit answers

View past attempts

📦 Folder Structure
src/
├── auth/
├── tests/
├── users/
├── questions/
test/
├── tests.service.spec.ts
.env.example
README.md
package.json


🔧 Setup Instructions
 Clone the repository
git clone https://github.com/nil-singh/lms-backend.git
cd lms-backend

1️⃣ Install dependencies
npm install

2️⃣ Copy environment config
cp .env.example .env

Example .env:
MONGO_URI=mongodb://localhost:27017/lms
JWT_SECRET=your-secret-key

3️⃣ Start MongoDB (local)
mongod

▶️ Running the Application
Development Mode
npm run start:dev

Production Mode
npm run build
npm run start:prod

Server runs at:

http://localhost:5000

🧪 Running Tests
Unit Tests
npm run test

Watch Mode
npm run test:watch

Coverage Report
npm run test:cov

🔥 API Endpoints
Auth
Method Endpoint Description
POST /register_user User signup
POST /login_user User login
User Test APIs
Method Endpoint Description
POST /tests/start Start a test
GET /tests/:testId/question Get next adaptive question
POST /tests/:testId/questions/:questionId/answer Submit answer
GET /tests/user/all Get user's test history
Admin APIs
Method Endpoint Description
GET /tests/admin/all-results All user test results

(Admin-only, protected by guard)

🧑‍💻 Available Scripts
Script Description
start Start server
start:dev Hot-reload dev mode
build Compile TS
test Run all unit tests
test:watch Watch-test mode
test:cov Test coverage report
seed Seed database
