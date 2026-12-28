import { readFileSync } from "node:fs";
import { onRequest } from "../../functions/api/nq/[[path]].js";

/** Minimal stand-in for a Cloudflare D1 binding, backed by Node's built-in SQLite. */
export function fakeD1() {
  const { DatabaseSync } = process.getBuiltinModule("node:sqlite");
  const db = new DatabaseSync(":memory:");
  const prepare = (sql: string) => {
    let args: (string | number)[] = [];
    const stmt = {
      bind: (...a: (string | number)[]) => ((args = a), stmt),
      first: async () => db.prepare(sql).get(...args) ?? null,
      run: async () => ({ meta: { changes: Number(db.prepare(sql).run(...args).changes) } }),
    };
    return stmt;
  };
  return {
    prepare,
    batch: async (stmts: ReturnType<typeof prepare>[]) => {
      for (const s of stmts) await s.run();
    },
  };
}
export type FakeD1 = ReturnType<typeof fakeD1>;

const ORIGIN = "https://example.test";

export async function call(db: FakeD1 | undefined, path: string, init: RequestInit = {}, ip = "1.1.1.1", origin?: string): Promise<Response> {
  const headers = new Headers(init.headers);
  headers.set("cf-connecting-ip", ip);
  const request = new Request(`${ORIGIN}/api/nq/${path}`, { ...init, headers });
  // `origin` is a forbidden header name in some fetch implementations, so it is patched in here
  const get = request.headers.get.bind(request.headers);
  Object.defineProperty(request.headers, "get", { value: (k: string) => (k === "origin" ? origin ?? null : get(k)) });
  return onRequest({ request, env: { NQ_DB: db }, params: { path: path.split("/") } });
}

export const post = (db: FakeD1, path: string, body: unknown, token?: string, ip?: string) =>
  call(db, path, { method: "POST", body: JSON.stringify(body), headers: token ? { authorization: `Bearer ${token}` } : {} }, ip);

export const put = (db: FakeD1, token: string, body: unknown) =>
  call(db, "state", { method: "PUT", body: JSON.stringify(body), headers: { authorization: `Bearer ${token}` } });

export const state = async (db: FakeD1, token: string) =>
  (await call(db, "state", { headers: { authorization: `Bearer ${token}` } })).json();

type State = { xp: number; rooms: Record<string, { done?: boolean; stars?: number }>; drafts: Record<string, string>; [k: string]: unknown };

/** Runs the real sync code from the game page as one "browser" with its own localStorage. */
export function browser(page: "index" | "en", db: FakeD1) {
  const html = readFileSync(`public/numcs-quest/${page}.html`, "utf8");
  const between = (a: string, b: string) => {
    const i = html.indexOf(a), j = html.indexOf(b, i);
    if (i < 0 || j < 0) throw new Error(`marker not found: ${a}`);
    return html.slice(i, j);
  };
  const code =
    between("const KEY = 'numcsquest.v2'", "const ROOMS = []") +
    between("const AUTH_KEY", "document.addEventListener('visibilitychange', () => {\n  if (document.visibilityState === 'hidden' && SYNC");
  const store = new Map<string, string>();
  const localStorage = {
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => void store.set(k, String(v)),
    removeItem: (k: string) => void store.delete(k),
  };
  const net = { online: true };
  const fetch = (url: string, init: RequestInit) => {
    if (!net.online) return Promise.reject(new TypeError("offline"));
    return call(db, url.replace("/api/nq/", ""), init);
  };
  const load = () =>
    new Function(
      "localStorage", "fetch", "location", "renderHud", "toast", "go", "$", "L_ACC", "setTimeout",
      `let CUR = null; ${code}; return { SYNC, save, get S() { return S; } };`,
    )(localStorage, fetch, { protocol: "https:" }, () => {}, () => {}, () => {}, () => null, { expired: "" }, () => 0) as {
      SYNC: {
        dirty: boolean;
        init(): Promise<void>;
        signIn(mode: string, name: string, pass: string): Promise<void>;
        push(): Promise<void>;
        pull(): Promise<void>;
        req(path: string, method: string, data: unknown): Promise<unknown>;
        forget(): void;
      };
      save(): void;
      readonly S: State;
    };
  let tab = load();
  return {
    net,
    store,
    get S() { return tab.S; },
    get sync() { return tab.SYNC; },
    reload: async () => { tab = load(); await tab.SYNC.init(); },
    signIn: (mode: "login" | "register", name: string) => tab.SYNC.signIn(mode, name, "password1"),
    signOut: async () => {
      await tab.SYNC.push();
      try { await tab.SYNC.req("logout", "POST", {}); } catch { /* offline */ }
      tab.SYNC.forget();
    },
    /** Finish a room locally without uploading yet. */
    solve: (room: string) => { tab.S.rooms[room] = { done: true, stars: 3 }; tab.save(); tab.SYNC.dirty = true; },
    upload: () => tab.SYNC.push(),
  };
}
