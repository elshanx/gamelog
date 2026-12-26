import assert from "node:assert/strict";
import { test } from "node:test";
import { localUrl } from "./guard.mts";

test("accepts local hosts", () => {
  for (const value of ["http://localhost:8080", "http://127.0.0.1:8080", "postgres://u:p@[::1]:5432/db"]) {
    assert.doesNotThrow(() => localUrl(value, "url"));
  }
});

test("refuses other hosts without echoing the value", () => {
  const values = ["https://api.example.com", "postgres://u:secret@db.example.com/x", "http://localhost.example.com", "nonsense", ""];
  for (const value of values) {
    assert.throws(() => localUrl(value, "DATABASE_URL"), (error: Error) => !error.message.includes("secret") && error.message.startsWith("DATABASE_URL"));
  }
});
