BANGLADESH TRAVEL GUIDE - SERVER (Node.js + Express.js + MySQL)

Files
  index.js            starts the server
  app.js              the list of API addresses (routes)
  handlers.js         what each address does
  db.js               all MySQL queries (prepared statements)
  auth.js             password hashing + login tokens (JWT)
  validation.js       checks the data sent by the website
  chatbotLogic.js     keyword chatbot (backup when the AI is off)
  mailer.js           sends the contact message to the owner by email (Resend)
  ai.js               AI chatbot (OpenAI) with your destination data as facts, plus usage limits
  schema.sql          the 3 database tables
  scripts/setup.js    creates the database, tables, destinations, admin
  data/seedDestinations.js   the 10 starting destinations

API
  PUBLIC
    GET    /api/health
    GET    /api/destinations            (?search=syl to search by name)
    GET    /api/destinations/:id
    POST   /api/chat                    { "message": "Best time for Sylhet" }
    POST   /api/messages                { "name", "email", "message" }
    POST   /api/admin/login             { "username", "password" } -> token
  ADMIN ONLY  (header:  Authorization: Bearer <token>)
    POST   /api/destinations
    PUT    /api/destinations/:id
    DELETE /api/destinations/:id
    GET    /api/admin/messages
    DELETE /api/admin/messages/:id
