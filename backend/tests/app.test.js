const { describe, it, before, after } = require("node:test");
const assert = require("node:assert/strict");
const jwt = require("jsonwebtoken");

process.env.NODE_ENV = "test";
process.env.JWT_SECRET = "test-jwt-secret";

const app = require("../src/app");

let server;
let baseUrl;

before(() => {
  return new Promise((resolve) => {
    server = app.listen(0, () => {
      const { port } = server.address();
      baseUrl = `http://127.0.0.1:${port}`;
      resolve();
    });
  });
});

after(() => {
  return new Promise((resolve) => {
    server.close(resolve);
  });
});

describe("MovieFlix Backend API", () => {
  it("GET / returns 200", async () => {
    const res = await fetch(`${baseUrl}/`);
    assert.equal(res.status, 200);
    assert.equal(await res.text(), "Backend is working!");
  });

  it("GET /health returns 503 when DB is disconnected", async () => {
    const res = await fetch(`${baseUrl}/health`);
    assert.equal(res.status, 503);
    const body = await res.json();
    assert.equal(body.status, "degraded");
    assert.equal(body.db, "disconnected");
  });

  it("GET /unknown returns 404 JSON", async () => {
    const res = await fetch(`${baseUrl}/api/does-not-exist`);
    assert.equal(res.status, 404);
    const body = await res.json();
    assert.equal(body.message, "Route not found");
  });

  it("POST /api/auth/signup rejects invalid payload with 400", async () => {
    const res = await fetch(`${baseUrl}/api/auth/signup`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: "not-an-email", password: "123" }),
    });
    assert.equal(res.status, 400);
    const body = await res.json();
    assert.ok(body.message);
  });

  it("POST /api/auth/reset-password rejects short password with 400", async () => {
    const res = await fetch(`${baseUrl}/api/auth/reset-password`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: "user@example.com",
        code: "123456",
        newPassword: "short",
      }),
    });
    assert.equal(res.status, 400);
  });

  it("GET /api/favorites rejects unauthenticated requests with 401", async () => {
    const res = await fetch(`${baseUrl}/api/favorites`);
    assert.equal(res.status, 401);
  });

  it("GET /api/auth/me rejects invalid cookie token with 401", async () => {
    const res = await fetch(`${baseUrl}/api/auth/me`, {
      headers: { Cookie: "token=invalid.jwt.token" },
    });
    assert.equal(res.status, 401);
  });

  it("PATCH /api/auth/me rejects unauthenticated requests with 401", async () => {
    const res = await fetch(`${baseUrl}/api/auth/me`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: "Test", username: "testuser" }),
    });
    assert.equal(res.status, 401);
  });

  it("POST /api/auth/change-password rejects unauthenticated requests with 401", async () => {
    const res = await fetch(`${baseUrl}/api/auth/change-password`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ currentPassword: "old", newPassword: "newpassword123" }),
    });
    assert.equal(res.status, 401);
  });

  it("DELETE /api/auth/me rejects unauthenticated requests with 401", async () => {
    const res = await fetch(`${baseUrl}/api/auth/me`, {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password: "secret" }),
    });
    assert.equal(res.status, 401);
  });

  it("GET /api/movies/bad-id rejects non-numeric movie id with 400", async () => {
    const res = await fetch(`${baseUrl}/api/movies/abc`);
    assert.equal(res.status, 400);
    const body = await res.json();
    assert.equal(body.message, "Invalid movie id");
  });

  it("GET /api/movies/free/:identifier rejects invalid identifier with 400", async () => {
    const res = await fetch(`${baseUrl}/api/movies/free/bad$id!`);
    assert.equal(res.status, 400);
    const body = await res.json();
    assert.equal(body.message, "Invalid movie identifier");
  });

  it("POST /api/auth/logout clears token cookie", async () => {
    const res = await fetch(`${baseUrl}/api/auth/logout`, { method: "POST" });
    assert.equal(res.status, 200);
    const setCookie = res.headers.get("set-cookie") || "";
    assert.ok(setCookie.includes("token=;"));
  });

  it("accepts valid HS256 JWT in Authorization header on protected routes", async () => {
    const validToken = jwt.sign({ id: "507f1f77bcf86cd799439011" }, process.env.JWT_SECRET, {
      expiresIn: "1h",
    });
    // Without a DB connection, mongoose throws/times out or fails; we just verify auth middleware passed
    // by testing invalid JSON on /api/favorites/toggle which hits express.json before DB
    const res = await fetch(`${baseUrl}/api/favorites/toggle`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${validToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ movieId: "not-a-number" }),
    });
    assert.equal(res.status, 400);
    const body = await res.json();
    assert.equal(body.message, "Invalid movie id");
  });
});
