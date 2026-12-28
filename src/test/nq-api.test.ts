// @vitest-environment node
import { beforeEach, describe, expect, it } from "vitest";
import { call, fakeD1, post, put, state, type FakeD1 } from "./nq-helpers";

let db: FakeD1;
const cred = { name: "alice", pass: "password1" };
const register = async (name = "alice") => (await (await post(db, "register", { ...cred, name })).json()).token as string;

beforeEach(async () => {
  db = fakeD1();
  // The API creates its tables once per process, so every fresh database gets them from a new import.
  const { readFileSync } = await import("node:fs");
  const src = readFileSync("functions/api/nq/[[path]].js", "utf8");
  for (const [, sql] of src.matchAll(/`(CREATE TABLE[^`]+)`/g)) await db.prepare(sql).run();
});

describe("accounts", () => {
  it("answers 503 without a database", async () => {
    expect((await call(undefined, "health")).status).toBe(503);
  });

  it("registers, logs in, logs out", async () => {
    const token = await register();
    expect((await post(db, "login", cred)).status).toBe(200);
    expect((await post(db, "login", { ...cred, pass: "wrongpass" })).status).toBe(401);
    expect((await post(db, "logout", {}, token)).status).toBe(200);
    expect((await put(db, token, { data: {}, base: 0 })).status).toBe(401);
  });

  it("gives a name to only one of two simultaneous registrations", async () => {
    const res = await Promise.all([post(db, "register", cred), post(db, "register", { ...cred, pass: "password2" })]);
    expect(res.map((r) => r.status).sort()).toEqual([200, 409]);
  });

  it("rejects requests from other sites", async () => {
    expect((await call(db, "health", {}, "1.1.1.1", "https://evil.test")).status).toBe(403);
    expect((await call(db, "health", {}, "1.1.1.1", "https://example.test")).status).toBe(200);
  });

  it("deletes an account only with the right password", async () => {
    const token = await register();
    expect((await post(db, "delete", { pass: "wrongpass" }, token)).status).toBe(401);
    expect((await post(db, "delete", { pass: cred.pass }, token)).status).toBe(200);
    expect((await post(db, "login", cred)).status).toBe(401);
  });
});

describe("login limits", () => {
  const wrong = (ip: string, name = "alice") => post(db, "login", { name, pass: "wrongpass" }, undefined, ip);

  it("blocks the guesser but not the owner", async () => {
    await register();
    for (let i = 0; i < 10; i++) expect((await wrong("6.6.6.6")).status).toBe(401);
    expect((await wrong("6.6.6.6")).status).toBe(429);
    expect((await post(db, "login", cred, undefined, "1.1.1.1")).status).toBe(200);
  });

  it("resets after a successful login", async () => {
    await register();
    for (let round = 0; round < 2; round++) {
      for (let i = 0; i < 9; i++) await wrong("1.1.1.1");
      expect((await post(db, "login", cred)).status).toBe(200);
    }
  });

  it("caps guesses over many names, and treats an IPv6 /64 as one client", async () => {
    let last = 0;
    for (let i = 0; i < 51; i++) last = (await wrong(`2001:db8:0:1::${i.toString(16)}`, `user${i}`)).status;
    expect(last).toBe(429);
    expect((await wrong("2001:db8:0:2::1", "user0")).status).toBe(401);
  });
});

describe("saving progress", () => {
  it("refuses to overwrite a newer state and returns it", async () => {
    const token = await register();
    const first = await (await put(db, token, { data: { xp: 1 }, base: 0 })).json();
    const second = await (await put(db, token, { data: { xp: 2 }, base: first.updated })).json();
    expect(second.updated).toBeGreaterThan(first.updated);

    for (const base of [0, first.updated]) {
      const stale = await put(db, token, { data: { xp: 9 }, base });
      expect(stale.status).toBe(409);
      expect(await stale.json()).toEqual({ error: "conflict", data: { xp: 2 }, updated: second.updated });
    }
    expect((await state(db, token)).data).toEqual({ xp: 2 });
  });

  it("still accepts tabs opened before `base` existed", async () => {
    const token = await register();
    expect((await put(db, token, { data: { xp: 1 } })).status).toBe(200);
    expect((await put(db, token, { data: { xp: 2 } })).status).toBe(200);
  });

  it("rejects malformed input", async () => {
    const token = await register();
    for (const body of [null, { data: [] }, { data: {}, base: "1" }, { data: {}, base: -1 }]) expect((await put(db, token, body)).status).toBe(400);
  });
});
