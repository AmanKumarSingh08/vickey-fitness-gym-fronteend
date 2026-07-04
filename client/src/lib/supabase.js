// Supabase-compatible REST client that talks to our Express backend.
// Kept API-compatible so UI code works without changes.
import axios from "axios";

const API_URL = import.meta.env.VITE_API_URL || "";

const api = axios.create({ baseURL: API_URL });
api.interceptors.request.use((cfg) => {
  const token = localStorage.getItem("vf_token");
  if (token) cfg.headers.Authorization = `Bearer ${token}`;
  return cfg;
});

let currentSession = null;
const listeners = [];

function emit(event) {
  listeners.forEach((cb) => cb(event, currentSession));
}

function setSession(s) {
  currentSession = s;
  if (s?.access_token) localStorage.setItem("vf_token", s.access_token);
  else localStorage.removeItem("vf_token");
}

let hydratePromise = null;
function hydrate() {
  if (hydratePromise) return hydratePromise;
  hydratePromise = (async () => {
    const token = localStorage.getItem("vf_token");
    if (!token) return;
    try {
      const { data } = await api.get("/api/auth/session");
      currentSession = { user: data.user, access_token: token };
    } catch {
      localStorage.removeItem("vf_token");
      currentSession = null;
    }
  })();
  return hydratePromise;
}

class Query {
  constructor(table) {
    this.table = table;
    this.filters = [];
    this._order = [];
    this._limit = null;
    this._count = null;
    this._head = false;
    this._single = false;
    this._maybe = false;
    this._action = "select";
    this._values = null;
    this._onConflict = null;
    this._selectAfter = false;
  }
  select(cols = "*", opts = {}) {
    if (this._action !== "select") this._selectAfter = true;
    if (opts.count) this._count = opts.count;
    if (opts.head) this._head = true;
    return this;
  }
  insert(v) { this._action = "insert"; this._values = v; return this; }
  update(v) { this._action = "update"; this._values = v; return this; }
  delete() { this._action = "delete"; return this; }
  upsert(v, o = {}) { this._action = "upsert"; this._values = v; this._onConflict = o.onConflict || null; return this; }
  eq(c, v) { this.filters.push({ op: "eq", col: c, val: v }); return this; }
  neq(c, v) { this.filters.push({ op: "neq", col: c, val: v }); return this; }
  gt(c, v) { this.filters.push({ op: "gt", col: c, val: v }); return this; }
  gte(c, v) { this.filters.push({ op: "gte", col: c, val: v }); return this; }
  lt(c, v) { this.filters.push({ op: "lt", col: c, val: v }); return this; }
  lte(c, v) { this.filters.push({ op: "lte", col: c, val: v }); return this; }
  in(c, v) { this.filters.push({ op: "in", col: c, val: v }); return this; }
  order(col, opts = {}) { this._order.push({ col, ascending: opts.ascending !== false }); return this; }
  limit(n) { this._limit = n; return this; }
  single() { this._single = true; return this._run(); }
  maybeSingle() { this._maybe = true; return this._run(); }
  then(res, rej) { return this._run().then(res, rej); }
  async _run() {
    await hydrate();
    try {
      const { data } = await api.post(`/api/query/${this.table}`, {
        action: this._action,
        filters: this.filters,
        order: this._order,
        limit: this._limit,
        count: this._count,
        head: this._head,
        single: this._single,
        maybeSingle: this._maybe,
        values: this._values,
        onConflict: this._onConflict,
      });
      return data;
    } catch (err) {
      return { data: null, error: { message: err.response?.data?.message || err.message } };
    }
  }
}

const urlMap = {};

export const supabase = {
  from: (table) => new Query(table),
  auth: {
    async signInWithPassword({ email, password }) {
      try {
        const { data } = await api.post("/api/auth/signin", { email, password });
        setSession({ user: data.user, access_token: data.token });
        emit("SIGNED_IN");
        return { data: { session: currentSession, user: data.user }, error: null };
      } catch (err) {
        return { data: null, error: { message: err.response?.data?.message || "Invalid login credentials" } };
      }
    },
    async signUp({ email, password }) {
      try {
        const { data } = await api.post("/api/auth/signup", { email, password });
        setSession({ user: data.user, access_token: data.token });
        emit("SIGNED_IN");
        return { data: { user: data.user, session: currentSession }, error: null };
      } catch (err) {
        return { data: null, error: { message: err.response?.data?.message || "Signup failed" } };
      }
    },
    async signOut() { setSession(null); emit("SIGNED_OUT"); return { error: null }; },
    async getSession() { await hydrate(); return { data: { session: currentSession }, error: null }; },
    async getUser() { await hydrate(); return { data: { user: currentSession?.user || null }, error: null }; },
    async updateUser({ password }) {
      try {
        await api.post("/api/auth/update-password", { password });
        return { data: {}, error: null };
      } catch (err) {
        return { data: null, error: { message: err.response?.data?.message || "Failed" } };
      }
    },
    onAuthStateChange(cb) {
      listeners.push(cb);
      hydrate().then(() => cb("INITIAL_SESSION", currentSession));
      return {
        data: {
          subscription: {
            unsubscribe() {
              const i = listeners.indexOf(cb);
              if (i >= 0) listeners.splice(i, 1);
            },
          },
        },
      };
    },
  },
  storage: {
    from: (bucket) => ({
      async upload(path, file) {
        const fd = new FormData();
        fd.append("file", file);
        fd.append("path", path);
        fd.append("bucket", bucket);
        try {
          const { data } = await api.post("/api/storage/upload", fd, {
            headers: { "Content-Type": "multipart/form-data" },
          });
          urlMap[`${bucket}/${path}`] = data.publicUrl;
          return { data: { path, publicUrl: data.publicUrl }, error: null };
        } catch (err) {
          return { data: null, error: { message: err.response?.data?.message || "Upload failed" } };
        }
      },
      getPublicUrl(path) {
        return { data: { publicUrl: urlMap[`${bucket}/${path}`] || "" } };
      },
    }),
  },
  channel: () => {
    const ch = { on() { return ch; }, subscribe() { return ch; } };
    return ch;
  },
  removeChannel: () => {},
};
