// Start the seeded app first. All page changes use a temporary duplicate.
import assert from "node:assert/strict";
const origin = process.argv[2] || "http://localhost:3000",
  base = origin + "/api/v1";
async function request(path, method = "GET", body, token, extra = {}) {
  const r = await fetch(base + path, {
    method,
    headers: {
      "content-type": "application/json",
      ...(token ? {
        authorization: "Bearer " + token
      } : {}),
      ...extra
    },
    body: body === undefined ? undefined : JSON.stringify(body)
  });
  return {
    status: r.status,
    ...(await r.json())
  };
}
const check = (r, status = 200) => {
  assert.equal(r.status, status, JSON.stringify(r));
  return r.data;
};
check(await request("/pages/mine"), 401);
const login = check(await request("/auth/login", "POST", {
    email: "creator@demo.test",
    password: "Creator@123"
  })),
  token = login.token;
check(await request("/admin/stats", "GET", undefined, token), 403);
const own = check(await request("/pages/mine?search=Riya", "GET", undefined, token)).items.find(p => p.slug === "riya-midnight");
assert.ok(own, "Run npm run seed first.");
const draft = check(await request("/pages/" + own._id + "/duplicate", "POST", {}, token), 201);
const path = "/pages/" + draft._id;
try {
  check(await request(path, "PATCH", {
    revealAt: new Date(Date.now() + 3600000).toISOString(),
    password: "Open123"
  }, token));
  const kit = check(await request(path + "/publish", "POST", {}, token));
  assert.match(kit.qrCode, /^data:image\/png/);
  const pub = "/public/pages/" + encodeURIComponent(kit.slug),
    locked = check(await request(pub));
  assert.deepEqual(Object.keys(locked).sort(), ["locked", "name", "revealAt"]);
  check(await request(pub + "/wishes"), 403);
  check(await request(pub + "/unlock", "POST", {
    password: "Open123"
  }), 403);
  check(await request(path, "PATCH", {
    revealAt: null
  }, token));
  assert.ok(check(await request(pub)).passwordRequired);
  check(await request(pub + "/unlock", "POST", {
    password: "wrong"
  }), 403);
  const {
    viewToken
  } = check(await request(pub + "/unlock", "POST", {
    password: "Open123"
  }));
  const headers = {
    "x-view-token": viewToken
  };
  const publicData = check(await request(pub, "GET", undefined, null, headers));
  assert.equal(publicData.recipient.name, "Riya");
  assert.ok(!JSON.stringify(publicData).includes("passwordHash"));
  const first = await fetch(base + pub + "/view", {
    method: "POST",
    headers
  });
  assert.ok((await first.json()).data.counted);
  const cookie = first.headers.get("set-cookie").split(";")[0];
  assert.equal(check(await request(pub + "/view", "POST", {}, null, {
    ...headers,
    cookie
  })).counted, false);
  for (let i = 0; i < 3; i++) check(await request(pub + "/wishes", "POST", {
    name: "Guest",
    message: "Lovely!"
  }, null, headers), 201);
  check(await request(pub + "/wishes", "POST", {
    name: "Guest",
    message: "One more"
  }, null, headers), 429);
  const analytics = check(await request(path + "/insights", "GET", undefined, token));
  assert.equal(analytics.views, 1);
  assert.equal(analytics.wishes, 3);
  check(await request(path + "/wishes/" + analytics.wishesList[0]._id, "DELETE", undefined, token));
  check(await request(path + "/unpublish", "POST", {}, token));
  check(await request(pub), 404);
  assert.equal(check(await request(path + "/publish", "POST", {}, token)).slug, kit.slug);
  const html = await (await fetch(kit.url)).text();
  assert.ok(html.includes('property="og:title"'));
  console.log("PASS: authentication, roles, gates, publish, deduplication, wall, insights, permanent URL and OG.");
} finally {
  check(await request(path, "DELETE", undefined, token));
}
