// @vitest-environment node
import { readFileSync } from "node:fs";
import { beforeEach, describe, expect, it } from "vitest";
import { browser, fakeD1, type FakeD1 } from "./nq-helpers";

describe.each(["index", "en"] as const)("progress sync (%s.html)", (page) => {
  let db: FakeD1;
  beforeEach(async () => {
    db = fakeD1();
    const src = readFileSync("functions/api/nq/[[path]].js", "utf8");
    for (const [, sql] of src.matchAll(/`(CREATE TABLE[^`]+)`/g)) await db.prepare(sql).run();
  });
  const rooms = (b: ReturnType<typeof browser>) => Object.keys(b.S.rooms).sort();

  it("takes progress made without an account into the first account", async () => {
    const pc = browser(page, db);
    pc.solve("a");
    await pc.signIn("register", "alice");
    const phone = browser(page, db);
    await phone.signIn("login", "alice");
    expect(rooms(phone)).toEqual(["a"]);
  });

  it("keeps two people on one computer apart", async () => {
    const pc = browser(page, db);
    await pc.signIn("register", "alice");
    pc.solve("a");
    await pc.signOut();
    await pc.signIn("register", "bob");
    expect(rooms(pc)).toEqual([]);
    pc.solve("b");
    await pc.signOut();
    await pc.signIn("login", "alice");
    expect(rooms(pc)).toEqual(["a"]);
  });

  it("does not lose progress that could not be uploaded before the switch", async () => {
    const pc = browser(page, db);
    await pc.signIn("register", "alice");
    pc.net.online = false;
    pc.solve("offline");
    await pc.signOut();
    pc.net.online = true;
    await pc.signIn("register", "bob");
    expect(rooms(pc)).toEqual([]);
    await pc.signOut();
    await pc.signIn("login", "alice");
    expect(rooms(pc)).toEqual(["offline"]);
  });

  it("keeps the progress of two devices that are open at the same time", async () => {
    const pc = browser(page, db), phone = browser(page, db);
    await pc.signIn("register", "alice");
    await phone.signIn("login", "alice");
    pc.solve("pc");
    phone.solve("phone");
    await pc.upload();
    await phone.upload();
    const third = browser(page, db);
    await third.signIn("login", "alice");
    expect(rooms(third)).toEqual(["pc", "phone"]);
    expect(rooms(phone)).toEqual(["pc", "phone"]);
  });

  it("recognises the owner for people who were signed in before this existed", async () => {
    const pc = browser(page, db);
    await pc.signIn("register", "alice");
    pc.solve("a");
    pc.store.delete("numcsquest.owner");
    await pc.reload();
    await pc.signOut();
    await pc.signIn("register", "bob");
    expect(rooms(pc)).toEqual([]);
  });
});
