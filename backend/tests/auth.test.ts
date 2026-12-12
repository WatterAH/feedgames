import "./setup";
import assert from "node:assert/strict";
import bcryptjs from "bcryptjs";
import shortUUID from "short-uuid";
import https from "node:https";
import { createECDH } from "node:crypto";
import { EventEmitter } from "node:events";
import { AddressInfo } from "node:net";
import { after, afterEach, before, describe, it, mock } from "node:test";
import { io, server } from "../src/server";
import files from "../src/libs/files";
import { parseClip } from "../src/libs/clips";
import { createAccessToken, validateToken } from "../src/libs/token";
import alertService from "../src/service/alertService";
import inboxService from "../src/service/inboxService";
import postService from "../src/service/postService";
import pushService from "../src/service/pushService";
import socialService from "../src/service/socialService";
import userService from "../src/service/userService";
import ValService from "../src/service/valService";

const translator = shortUUID();

const owner = translator.generate();
const stranger = translator.generate();
const resource = translator.generate();

const ownerId = translator.toUUID(owner);
const strangerId = translator.toUUID(stranger);
const resourceId = translator.toUUID(resource);

const user: any = {
  id: ownerId,
  name: "Sam",
  username: "sam",
  email: "sam@example.com",
  password: "hash",
  followers: [],
  followed: [],
};

const post: any = {
  id: resourceId,
  user_id: ownerId,
  user,
  text: "gg",
  content: [{ type: "textonly", data: null }],
  liked: [{ id_user: strangerId }],
  saved: [],
  responsed: [{ count: 0 }],
};

const alert: any = { id: "1", receiver_id: ownerId, actor: user, post: null };

const ok = (data: any) => async () => ({ data, error: null });

let url = "";
let ownerToken = "";
let strangerToken = "";

const call = async (
  method: string,
  path: string,
  token?: string,
  body?: any,
) => {
  const isForm = body instanceof FormData;
  const headers: Record<string, string> = {};
  if (token) headers.Authorization = `Bearer ${token}`;
  if (body && !isForm) headers["Content-Type"] = "application/json";

  const res = await fetch(url + path, {
    method,
    headers,
    body: isForm ? body : JSON.stringify(body),
    redirect: "manual",
  });
  const isJson = res.headers.get("content-type")?.includes("json");
  const { data } = isJson ? await res.json() : { data: null };

  return { status: res.status, data, location: res.headers.get("location") };
};

const share = (content: any, token: string) => {
  const body = new FormData();
  body.append("text", "gg");
  body.append("content", JSON.stringify(content));

  return call("POST", "/posts", token, body);
};

const mockPosts = () => {
  const create = mock.method(postService, "create", ok({ ...post }));
  const content = mock.method(postService, "content", async () => true);

  return { create, content };
};

before(async () => {
  await new Promise<void>((resolve) => server.listen(0, resolve));

  const { port } = server.address() as AddressInfo;
  url = `http://127.0.0.1:${port}`;

  ownerToken = (await createAccessToken({ id: owner }))!;
  strangerToken = (await createAccessToken({ id: stranger }))!;
});

afterEach(() => mock.restoreAll());

after(() => {
  io.close();
  server.closeAllConnections();
});

describe("session", () => {
  const privateRoutes = [
    ["POST", "/posts"],
    ["PUT", `/posts/${resource}`],
    ["DELETE", `/posts/${resource}`],
    ["GET", "/posts/list/liked?page=0&limit=10"],
    ["GET", "/posts/list/saved?page=0&limit=10"],
    ["PUT", `/users/${owner}`],
    ["DELETE", "/users"],
    ["GET", `/parties/list/${owner}`],
    ["GET", `/parties/${resource}`],
    ["POST", "/parties/create"],
    ["GET", `/messages/${resource}`],
    ["POST", "/messages"],
    ["GET", `/messages/hasUnread/${owner}`],
    ["POST", "/messages/markAsRead"],
    ["GET", "/alerts/list"],
    ["GET", "/alerts/1"],
    ["PUT", `/alerts/${owner}`],
    ["DELETE", "/alerts/1"],
    ["GET", `/alerts/hasUnreadAlerts/${owner}`],
    ["POST", "/social/interact/liked"],
    ["DELETE", "/social/unInteract/liked"],
    ["POST", "/social/vote"],
    ["POST", "/social/follow"],
    ["DELETE", "/social/unFollow"],
    ["POST", "/social/block"],
    ["DELETE", "/social/unBlock"],
    ["POST", "/social/report"],
    ["GET", "/val/auth"],
    ["DELETE", `/val/unlink/${owner}`],
    ["GET", "/val/list"],
    ["GET", "/push"],
    ["POST", "/push"],
    ["DELETE", "/push"],
    ["GET", "/clips"],
    ["GET", "/music"],
    ["GET", "/bots/test"],
    ["POST", "/bots/post"],
  ];

  for (const [method, path] of privateRoutes) {
    it(`rejects ${method} ${path} without a token`, async () => {
      const res = await call(method, path);
      assert.equal(res.status, 401);
    });
  }

  it("rejects forged, recovery and link tokens", async () => {
    const recovery = await createAccessToken({ userId: ownerId });
    const link = await createAccessToken({ linkId: ownerId });

    for (const token of [ownerToken + "x", recovery, link]) {
      const res = await call("GET", "/alerts/list", token);
      assert.equal(res.status, 401);
    }
  });

  it("keeps the feed public", async () => {
    mock.method(postService, "list", ok([post]));

    const res = await call("GET", "/posts/list/feed?page=0&limit=10");
    assert.equal(res.status, 200);
    assert.equal(res.data[0].isLiked, false);
  });

  it("does not accept a session token to reset a password", async () => {
    const update = mock.method(userService, "update", ok(user));

    const body = { password: "new", token: ownerToken };
    const res = await call("POST", "/service/resetPassword", "", body);
    assert.equal(res.status, 401);
    assert.equal(update.mock.callCount(), 0);
  });

  it("does not return the password hash after a reset", async () => {
    mock.method(userService, "update", ok(user));

    const token = await createAccessToken({ userId: ownerId });
    const body = { password: "new", token };
    const res = await call("POST", "/service/resetPassword", "", body);
    assert.equal(res.data, true);
  });
});

describe("posts", () => {
  it("only lets the owner delete", async () => {
    mock.method(postService, "find", ok(post));
    const remove = mock.method(postService, "delete", async () => true);

    const denied = await call("DELETE", `/posts/${resource}`, strangerToken);
    assert.equal(denied.status, 403);
    assert.equal(remove.mock.callCount(), 0);

    const allowed = await call("DELETE", `/posts/${resource}`, ownerToken);
    assert.equal(allowed.status, 200);
    assert.equal(remove.mock.callCount(), 1);
  });

  it("only lets the owner edit, and only the text", async () => {
    mock.method(postService, "find", ok(post));
    const update = mock.method(postService, "update", async () => true);
    const body = { text: "wp", user_id: strangerId };

    const path = `/posts/${resource}`;
    const denied = await call("PUT", path, strangerToken, body);
    assert.equal(denied.status, 403);
    assert.equal(update.mock.callCount(), 0);

    const allowed = await call("PUT", path, ownerToken, body);
    assert.equal(allowed.status, 200);
    assert.deepEqual(update.mock.calls[0].arguments, [
      resourceId,
      { text: "wp" },
    ]);
  });

  it("creates as the session user, not the one in the body", async () => {
    const create = mock.method(postService, "create", ok({ ...post }));
    mock.method(postService, "content", async () => true);

    const body = new FormData();
    body.append("userId", owner);
    body.append("text", "gg");
    body.append("content", "null");

    const res = await call("POST", "/posts", strangerToken, body);
    assert.equal(res.status, 200);

    const [data]: any[] = create.mock.calls[0].arguments;
    assert.equal(data.user_id, strangerId);
  });

  it("rejects image posts that point to an existing file", async () => {
    const create = mock.method(postService, "create", ok(post));

    const content = { type: "image", data: { url: "someone-elses-file" } };
    const body = new FormData();
    body.append("text", "gg");
    body.append("content", JSON.stringify(content));

    const res = await call("POST", "/posts", strangerToken, body);
    assert.equal(res.status, 400);
    assert.equal(create.mock.callCount(), 0);
  });

  it("marks likes for the viewer on someone else's profile", async () => {
    const from = mock.method(postService, "from", ok([post]));
    const path = `/posts/list/user?page=0&limit=10&request_id=${owner}`;

    const viewer = await call("GET", path, strangerToken);
    assert.equal(from.mock.calls[0].arguments[0], ownerId);
    assert.equal(viewer.data[0].isLiked, true);

    const self = await call("GET", path, ownerToken);
    assert.equal(self.data[0].isLiked, false);
  });

  it("shows the parent of each reply unless its author is hidden", async () => {
    const parent = { ...post, user_id: strangerId };
    const reply = { ...post, parent };
    mock.method(postService, "from", ok([reply]));
    const path = `/posts/list/user?page=0&limit=10&request_id=${owner}&filter=replies`;

    const shown = await call("GET", path, ownerToken);
    assert.equal(shown.data[0].parent.id, resource);

    mock.method(socialService, "hidden", async () => [strangerId]);
    const hidden = await call("GET", path, ownerToken);
    assert.equal(hidden.data[0].parent, null);
  });

  it("filters a profile's posts and rejects unknown filters", async () => {
    const from = mock.method(postService, "from", ok([post]));
    const path = `/posts/list/user?page=0&limit=10&request_id=${owner}`;

    await call("GET", path, strangerToken);
    await call("GET", `${path}&filter=clip`, strangerToken);
    const invalid = await call("GET", `${path}&filter=likes`, strangerToken);

    assert.equal(from.mock.calls[0].arguments[3], "posts");
    assert.equal(from.mock.calls[1].arguments[3], "clip");
    assert.equal(invalid.status, 400);
    assert.equal(from.mock.callCount(), 2);
  });
});

describe("malformed requests", () => {
  it("answers with an error instead of crashing", async () => {
    const post = await call("POST", "/posts", ownerToken, {});
    const edit = await call("PUT", `/posts/${resource}`, ownerToken, {});
    const profile = await call("PUT", `/users/${owner}`, ownerToken, {});
    assert.deepEqual(
      [post.status, edit.status, profile.status],
      [500, 500, 500],
    );
  });
});

describe("profiles", () => {
  it("only shows the email to its owner", async () => {
    mock.method(userService, "find", ok(user));

    const visitor = await call("GET", `/users/${owner}?requestId=${owner}`);
    assert.equal(visitor.status, 200);
    assert.equal(visitor.data.email, undefined);
    assert.equal(visitor.data.password, undefined);

    const self = await call("GET", `/users/${owner}`, ownerToken);
    assert.equal(self.data.email, user.email);
  });

  it("updates the session user and ignores private fields", async () => {
    const update = mock.method(userService, "update", ok(user));

    const profile = { name: "X", username: "x", bio: "hi", theme: "default" };
    const extra = { email: "x@x.com", password: "x", id: ownerId };
    const body = new FormData();
    body.append("data", JSON.stringify({ ...profile, ...extra }));

    const res = await call("PUT", `/users/${owner}`, strangerToken, body);
    assert.equal(res.status, 200);
    assert.deepEqual(update.mock.calls[0].arguments, [strangerId, profile]);
  });

  it("logs in and returns a token that works", async () => {
    const password = await bcryptjs.hash("secret", 4);
    mock.method(userService, "find", ok({ ...user, password }));
    mock.method(alertService, "list", ok([alert]));

    const body = { username: "sam", password: "secret" };
    const login = await call("POST", "/users/auth", "", body);
    assert.equal(login.data.user.email, user.email);

    const res = await call("GET", "/alerts/list", login.data.token);
    assert.equal(res.status, 200);
  });
});

describe("alerts and social", () => {
  it("only lets the receiver read or delete an alert", async () => {
    mock.method(alertService, "find", ok(alert));
    const remove = mock.method(alertService, "delete", async () => true);

    const read = await call("GET", "/alerts/1", strangerToken);
    const denied = await call("DELETE", "/alerts/1", strangerToken);
    assert.equal(read.status, 403);
    assert.equal(denied.status, 403);
    assert.equal(remove.mock.callCount(), 0);

    const allowed = await call("DELETE", "/alerts/1", ownerToken);
    assert.equal(allowed.status, 200);
  });

  it("likes as the session user and alerts the real author", async () => {
    mock.method(postService, "find", ok(post));
    mock.method(socialService, "isBlocked", async () => false);
    mock.method(socialService, "uninteract", async () => true);
    const interact = mock.method(socialService, "interact", async () => true);
    const create = mock.method(alertService, "create", ok(alert));

    const body = { userId: owner, postId: resource, postUser: stranger };
    await call("POST", "/social/interact/liked", strangerToken, body);

    assert.equal(interact.mock.calls[0].arguments[0], strangerId);

    const [data]: any[] = create.mock.calls[0].arguments;
    assert.equal(data.actor_id, strangerId);
    assert.equal(data.receiver_id, ownerId);
  });

  it("follows as the session user", async () => {
    mock.method(socialService, "isBlocked", async () => false);
    mock.method(socialService, "unfollow", async () => true);
    const follow = mock.method(socialService, "follow", async () => true);
    mock.method(alertService, "create", ok(alert));

    const body = { followerId: owner, followedId: resource };
    await call("POST", "/social/follow", strangerToken, body);
    assert.deepEqual(follow.mock.calls[0].arguments, [strangerId, resourceId]);
  });
});

describe("account deletion", () => {
  const leaving = { ...user, delete_at: "2027-01-01T00:00:00.000Z" };

  it("asks for the password before scheduling the deletion", async () => {
    const password = await bcryptjs.hash("secret", 4);
    mock.method(userService, "find", ok({ ...user, password }));
    const update = mock.method(userService, "update", ok(user));
    const clear = mock.method(pushService, "clear", async () => true);

    const wrong = { password: "nope" };
    const denied = await call("DELETE", "/users", ownerToken, wrong);
    assert.equal(denied.status, 403);
    assert.equal(update.mock.callCount(), 0);

    const before = Date.now();
    const right = { password: "secret" };
    const allowed = await call("DELETE", "/users", ownerToken, right);
    assert.equal(allowed.status, 200);

    const [id, data]: any[] = update.mock.calls[0].arguments;
    const days = (Date.parse(data.delete_at) - before) / 86_400_000;
    assert.equal(id, ownerId);
    assert.ok(days > 29.99 && days < 30.01);
    assert.deepEqual(clear.mock.calls[0].arguments, [ownerId]);
  });

  it("restores the account when you log in again", async () => {
    const password = await bcryptjs.hash("secret", 4);
    mock.method(userService, "find", ok({ ...leaving, password }));
    const update = mock.method(userService, "update", ok(user));

    const body = { username: "sam", password: "secret" };
    const res = await call("POST", "/users/auth", "", body);
    assert.equal(res.data.restored, true);
    assert.equal(res.data.user.delete_at, undefined);
    assert.deepEqual(update.mock.calls[0].arguments, [
      ownerId,
      { delete_at: null },
    ]);
  });

  it("does not restore with an old session", async () => {
    mock.method(userService, "find", ok(leaving));
    const update = mock.method(userService, "update", ok(user));

    const res = await call("POST", `/users/refresh/${ownerToken}`);
    assert.equal(res.status, 401);
    assert.equal(update.mock.callCount(), 0);
  });

  it("hides the profile from everyone but its owner", async () => {
    mock.method(userService, "find", ok(leaving));
    mock.method(socialService, "blocked", async () => []);

    const visitor = await call("GET", `/users/${owner}`, strangerToken);
    const self = await call("GET", `/users/${owner}`, ownerToken);
    assert.deepEqual([visitor.status, self.status], [404, 200]);
  });

  it("hides their posts while the deletion is pending", async () => {
    mock.method(userService, "deactivated", async () => [ownerId]);
    mock.method(socialService, "blocked", async () => []);
    mock.method(postService, "find", ok(post));
    const list = mock.method(postService, "list", ok([]));

    const single = await call("GET", `/posts/${resource}`);
    assert.equal(single.status, 404);

    await call("GET", "/posts/list/feed?page=0&limit=10", strangerToken);
    assert.deepEqual(list.mock.calls[0].arguments[2], [ownerId]);
  });

  it("only purges with the key, files first", async () => {
    const expired = {
      id: ownerId,
      pfp: "face.png",
      posts: [
        { content: [{ type: "image", data: { url: "shot.png" } }] },
        { content: { type: "clip", data: { image: "thumb.png" } } },
        { content: [{ type: "textonly", data: null }] },
      ],
    };
    mock.method(userService, "expired", ok([expired]));
    const remove = mock.method(files, "deleteFile", async () => ({
      error: null,
    }));
    const destroy = mock.method(userService, "delete", async () => true);

    const denied = await call("POST", "/service/purge");
    assert.equal(denied.status, 401);
    assert.equal(destroy.mock.callCount(), 0);

    const res = await fetch(url + "/service/purge", {
      method: "POST",
      headers: { "x-purge-key": "test-purge-key" },
    });
    const { data } = await res.json();
    assert.deepEqual(data, { purged: 1, failed: 0 });

    const removed = remove.mock.calls.map((c) => c.arguments.join("/"));
    assert.deepEqual(removed.sort(), [
      "face.png/pfp",
      "shot.png/images",
      "thumb.png/images",
    ]);
    assert.deepEqual(destroy.mock.calls[0].arguments, [ownerId]);
  });
});

describe("blocks and reports", () => {
  it("hides blocked authors from the feed of who blocked them", async () => {
    mock.method(socialService, "blocked", async () => [ownerId]);
    const list = mock.method(postService, "list", ok([]));

    await call("GET", "/posts/list/feed?page=0&limit=10", strangerToken);
    assert.deepEqual(list.mock.calls[0].arguments, [10, 0, [ownerId]]);
  });

  it("blocks as the session user and drops follows both ways", async () => {
    const block = mock.method(socialService, "block", async () => true);
    const unfollow = mock.method(socialService, "unfollow", async () => true);

    const body = { userId: owner };
    const res = await call("POST", "/social/block", strangerToken, body);
    assert.equal(res.status, 200);
    assert.deepEqual(block.mock.calls[0].arguments, [strangerId, ownerId]);

    const pairs = unfollow.mock.calls.map((c) => c.arguments);
    assert.deepEqual(pairs, [
      [strangerId, ownerId],
      [ownerId, strangerId],
    ]);
  });

  it("does not let you block yourself", async () => {
    const block = mock.method(socialService, "block", async () => true);

    const body = { userId: owner };
    const res = await call("POST", "/social/block", ownerToken, body);
    assert.equal(res.status, 400);
    assert.equal(block.mock.callCount(), 0);
  });

  it("stops follows, likes, replies and parties across a block", async () => {
    mock.method(socialService, "isBlocked", async () => true);
    mock.method(postService, "find", ok(post));
    const follow = mock.method(socialService, "follow", async () => true);
    const like = mock.method(socialService, "interact", async () => true);
    const create = mock.method(postService, "create", ok(post));
    const party = mock.method(inboxService, "create", ok(null));

    const reply = new FormData();
    reply.append("text", "gg");
    reply.append("parentId", resource);
    reply.append("content", "null");

    const statuses = await Promise.all([
      call("POST", "/social/follow", strangerToken, { followedId: owner }),
      call("POST", "/social/interact/liked", strangerToken, {
        postId: resource,
      }),
      call("POST", "/posts", strangerToken, reply),
      call("POST", "/parties/create", strangerToken, { users: [owner] }),
    ]);

    const codes = statuses.map((res) => res.status);
    assert.deepEqual(codes, [403, 403, 403, 403]);
    assert.equal(follow.mock.callCount(), 0);
    assert.equal(like.mock.callCount(), 0);
    assert.equal(create.mock.callCount(), 0);
    assert.equal(party.mock.callCount(), 0);
  });

  it("reports the real author of a post, not the one in the body", async () => {
    mock.method(postService, "find", ok(post));
    const report = mock.method(socialService, "report", async () => true);

    const body = { postId: resource, userId: stranger, reason: "spam" };
    const res = await call("POST", "/social/report", strangerToken, body);
    assert.equal(res.status, 200);
    assert.deepEqual(report.mock.calls[0].arguments[0], {
      reporter_id: strangerId,
      user_id: ownerId,
      post_id: resourceId,
      reason: "spam",
    });
  });

  it("rejects unknown reasons and self reports", async () => {
    const report = mock.method(socialService, "report", async () => true);

    const reason = { userId: owner, reason: "boring" };
    const self = { userId: owner, reason: "spam" };
    const bad = await call("POST", "/social/report", strangerToken, reason);
    const own = await call("POST", "/social/report", ownerToken, self);
    assert.deepEqual([bad.status, own.status], [400, 400]);
    assert.equal(report.mock.callCount(), 0);
  });
});

describe("parties", () => {
  it("only lets members read and write", async () => {
    const isMember = async (_party: string, id: string) => id === ownerId;
    mock.method(inboxService, "isMember", isMember);
    mock.method(inboxService, "markAsRead", async () => true);
    const messages = mock.method(inboxService, "messages", ok([]));
    const send = mock.method(inboxService, "send", ok(null));

    const path = `/messages/${resource}?page=0&limit=20&userId=${owner}`;
    const body = { party_id: resource, user_id: owner, content: "hi" };

    const find = await call("GET", `/parties/${resource}`, strangerToken);
    const read = await call("GET", path, strangerToken);
    const write = await call("POST", "/messages", strangerToken, body);
    assert.deepEqual([find.status, read.status, write.status], [403, 403, 403]);
    assert.equal(messages.mock.callCount(), 0);
    assert.equal(send.mock.callCount(), 0);

    const allowed = await call("GET", path, ownerToken);
    assert.equal(allowed.status, 200);
  });
});

describe("riot", () => {
  it("signs the state and links the user who asked", async () => {
    mock.method(ValService.prototype, "exchange", async () => "access");
    mock.method(ValService.prototype, "identify", async () => "riot");
    const update = mock.method(userService, "update", ok(user));

    const auth = await call("GET", "/val/auth", ownerToken);
    const state = new URL(auth.data).searchParams.get("state")!;

    await call("GET", `/oauth2-callback?code=1&state=${state}`);
    assert.equal(update.mock.calls[0].arguments[0], ownerId);
  });

  it("gives no token when the state is not signed for linking", async () => {
    const update = mock.method(userService, "update", ok(user));

    for (const state of [ownerId, strangerToken]) {
      const res = await call("GET", `/oauth2-callback?code=1&state=${state}`);
      assert.equal(res.location, "http://client.test?error=true");
    }
    assert.equal(update.mock.callCount(), 0);
  });

  it("unlinks the session user, not the one in the url", async () => {
    const data = { ...user, id: strangerId };
    const update = mock.method(userService, "update", ok(data));

    const path = `/val/unlink/${owner}`;
    const res = await call("DELETE", path, strangerToken);
    assert.equal(update.mock.calls[0].arguments[0], strangerId);

    const session = await validateToken(res.data.token);
    assert.equal(session.id, stranger);
  });
});

describe("matches", () => {
  const riotId = { puuid: "me", gameName: "Sam", tagLine: "MX" };

  const rounds = [1, 2].map((roundNum) => ({
    roundNum,
    playerStats: [
      {
        puuid: "me",
        damage: [{ damage: 150, headshots: 1, bodyshots: 2, legshots: 1 }],
        economy: { spent: 2000 },
      },
      { puuid: "enemy", damage: [], economy: { spent: 4000 } },
    ],
  }));

  const match = (matchId: string, players = ["me", "enemy"]) => ({
    matchInfo: { matchId, queueId: "competitive", mapId: "ascent" },
    players: players.map((puuid, i) => ({
      puuid,
      teamId: i === 0 ? "Blue" : "Red",
      characterId: "jett",
      stats: { score: 500, kills: 4, deaths: 0, assists: 1 },
    })),
    teams: [
      { teamId: "Blue", won: true, roundsWon: 2 },
      { teamId: "Red", won: false, roundsWon: 0 },
    ],
    roundResults: rounds,
  });

  const stats = {
    matchId: "m1",
    mapId: "ascent",
    characterId: "jett",
    queueId: "Competitivo",
    results: "2-0",
    playerStats: { score: 500, kills: 4, deaths: 0, assists: 1 },
    kda: 5,
    scorePerRound: "250",
    killsPerRound: 2,
    damagePerRound: 150,
    hsPercentage: "25",
    economyRatio: 1,
  };

  const mockRiot = (responses: Record<string, any>) => {
    const urls: string[] = [];
    const realFetch = globalThis.fetch;

    mock.method(globalThis, "fetch", async (input: any, init: any) => {
      const path = String(input);
      if (!path.includes("riotgames.com")) return realFetch(input, init);

      urls.push(path);
      const key = path.split("/").pop()!;
      const isShard = path.includes("active-shards");
      const data = isShard ? responses.shard : responses[key];
      return new Response(JSON.stringify(data), { status: data ? 200 : 429 });
    });

    return urls;
  };

  it("lists the session user's matches and skips the ones that fail", async () => {
    mock.method(userService, "find", ok({ ...user, riotId }));
    const history = [
      { matchId: "m1", queueId: "competitive" },
      { matchId: "m2", queueId: "unrated" },
      { matchId: "m3", queueId: "deathmatch" },
    ];
    const urls = mockRiot({
      shard: { activeShard: "latam" },
      me: { history },
      m1: match("m1"),
    });

    const res = await call("GET", "/val/list", ownerToken);
    assert.equal(res.status, 200);
    assert.deepEqual(res.data, [stats]);

    const matchUrls = urls.filter((path) => path.includes("/val/match/"));
    assert.equal(matchUrls.length, 3);
    assert.ok(matchUrls.every((path) => path.startsWith("https://latam.")));
  });

  it("tells an empty history apart from a Riot failure", async () => {
    mock.method(userService, "find", ok({ ...user, riotId }));

    const urls = mockRiot({ me: { history: [] } });
    const empty = await call("GET", "/val/list", ownerToken);
    assert.deepEqual([empty.status, empty.data], [200, []]);
    assert.ok(urls[1].startsWith("https://na."));

    mock.restoreAll();
    mock.method(userService, "find", ok({ ...user, riotId }));
    mockRiot({});
    const failed = await call("GET", "/val/list", ownerToken);
    assert.equal(failed.status, 502);
  });

  it("asks to link Riot before listing", async () => {
    mock.method(userService, "find", ok({ ...user, riotId: null }));
    const urls = mockRiot({});

    const res = await call("GET", "/val/list", ownerToken);
    assert.equal(res.status, 400);
    assert.equal(urls.length, 0);
  });

  it("builds the stats from Riot and ignores the ones sent", async () => {
    const find = mock.method(userService, "find", ok({ ...user, riotId }));
    const { content } = mockPosts();
    mockRiot({ m1: match("m1") });

    const data = { matchId: "m1", kda: 99, playerStats: { kills: 50 } };
    const fake = { type: "valorant", data, parent: strangerId };
    const res = await share(fake, ownerToken);
    assert.equal(res.status, 200);
    assert.deepEqual(res.data.content, { type: "valorant", data: stats });

    assert.equal(find.mock.calls[0].arguments[0], ownerId);
    assert.deepEqual(content.mock.calls[0].arguments, [
      resourceId,
      { type: "valorant", data: stats },
    ]);
  });

  it("does not publish matches the user did not play", async () => {
    mock.method(userService, "find", ok({ ...user, riotId }));
    const { create } = mockPosts();
    mockRiot({ m1: match("m1", ["other", "enemy"]) });

    const foreign = { type: "valorant", data: { matchId: "m1" } };
    const missing = { type: "valorant", data: { matchId: "m2" } };
    for (const content of [foreign, missing]) {
      const res = await share(content, ownerToken);
      assert.equal(res.status, 502);
    }
    assert.equal(create.mock.callCount(), 0);
  });

  it("rejects broken content before saving", async () => {
    const { create } = mockPosts();
    const urls = mockRiot({});

    const broken = [
      { type: "valorant", data: null },
      { type: "valorant", data: { matchId: "../../riot" } },
      { type: "pixelart", data: null },
      { type: "pixelart", data: { gridSize: 10, cells: "A" } },
      { type: "pixelart", data: { gridSize: 999, cells: "" } },
    ];
    for (const content of broken) {
      const res = await share(content, ownerToken);
      assert.equal(res.status, 400);
    }
    assert.equal(create.mock.callCount(), 0);
    assert.equal(urls.length, 0);
  });

  it("keeps valid pixel art and drops extra fields", async () => {
    const { content } = mockPosts();

    const data = { gridSize: 2, cells: "AB01" };
    const art = { type: "pixelart", data, parent: strangerId };
    const res = await share(art, ownerToken);
    assert.equal(res.status, 200);
    assert.deepEqual(content.mock.calls[0].arguments, [
      resourceId,
      { type: "pixelart", data },
    ]);
  });

  it("serves the feed when a post has no content", async () => {
    mock.method(postService, "list", ok([{ ...post, content: [] }]));

    const res = await call("GET", "/posts/list/feed?page=0&limit=10");
    assert.equal(res.status, 200);
    assert.deepEqual(res.data[0].content, { type: "textonly", data: null });
  });
});

describe("clips", () => {
  const twitchId = "BraveTiger-a_1";
  const twitch = { provider: "twitch", id: twitchId };
  const medal = { provider: "medal", id: "m1" };
  const youtube = { provider: "youtube", id: "y-1" };

  const thumbnail = "https://cdn.test/480x272.jpg";
  const medalClip = {
    type: "clip",
    data: { url: "https://medal.tv/games/valorant/clips/m1?invite=x" },
  };

  const mockSites = (pages: Record<string, () => Response>) => {
    const urls: string[] = [];
    const realFetch = globalThis.fetch;

    mock.method(globalThis, "fetch", async (input: any, init: any) => {
      const path = String(input);
      if (path.startsWith(url)) return realFetch(input, init);

      urls.push(path);
      const host = new URL(path).host;
      return pages[host]?.() ?? new Response(null, { status: 404 });
    });

    return urls;
  };

  const oembed = () => Response.json({ thumbnail_url: thumbnail });
  const picture = () =>
    new Response("jpg", { headers: { "content-type": "image/jpeg" } });

  const mockUpload = (error: any = null) =>
    mock.method(files, "createFile", async () => ({ filename: "f1", error }));

  it("reads the links of each site", () => {
    const links: [string, any][] = [
      [medalClip.data.url, medal],
      [`https://clips.twitch.tv/${twitchId}`, twitch],
      [`https://www.twitch.tv/sam/clip/${twitchId}?filter=clips`, twitch],
      [`https://m.twitch.tv/sam/clip/${twitchId}`, twitch],
      ["https://www.youtube.com/watch?v=y-1&t=10", youtube],
      ["https://youtu.be/y-1?si=x", youtube],
      ["https://music.youtube.com/watch?v=y-1&si=x", youtube],
      ["https://youtube.com/shorts/y-1", youtube],
      ["https://www.twitch.tv/sam", null],
      ["https://www.youtube.com/playlist?list=y-1", null],
      ["https://medal.tv.fake.com/games/valorant/clips/m1", null],
      ["https://medal.tv/games/valorant/clips/..%2F..", null],
    ];

    for (const [link, clip] of links) assert.deepEqual(parseClip(link), clip);
  });

  it("previews a clip before publishing", async () => {
    const urls = mockSites({ "medal.tv": oembed });
    const preview = (link: string) =>
      call("GET", `/clips?url=${encodeURIComponent(link)}`, ownerToken);

    const found = await preview(medalClip.data.url);
    assert.deepEqual(found.data, { ...medal, image: thumbnail });

    const missing = await preview("https://youtu.be/y-1");
    assert.equal(missing.status, 404);
    assert.equal(urls.length, 2);

    const other = await preview("http://127.0.0.1/admin");
    const empty = await call("GET", "/clips", ownerToken);
    assert.deepEqual([other.status, empty.status], [400, 400]);
    assert.equal(urls.length, 2);
  });

  it("saves the clip with its own copy of the thumbnail", async () => {
    const { content } = mockPosts();
    const upload = mockUpload();
    const urls = mockSites({ "medal.tv": oembed, "cdn.test": picture });

    const data = { ...medalClip.data, provider: "youtube", image: "stolen" };
    const res = await share({ type: "clip", data }, ownerToken);
    assert.equal(res.status, 200);

    const saved = { type: "clip", data: { ...medal, image: "f1" } };
    assert.deepEqual(res.data.content, saved);
    assert.deepEqual(content.mock.calls[0].arguments, [resourceId, saved]);

    const [image, folder]: any[] = upload.mock.calls[0].arguments;
    assert.deepEqual([image.mimetype, folder], ["image/jpeg", "images"]);
    assert.ok(urls.every((path) => !path.includes("invite")));
  });

  it("finds Twitch thumbnails inside the page", async () => {
    const { content } = mockPosts();
    mockUpload();
    const images = ["https://cdn.test/86x45.jpg", thumbnail];
    const page = `<script>{"thumbnailUrl":${JSON.stringify(images)}}</script>`;
    const urls = mockSites({
      "www.twitch.tv": () => new Response(page),
      "cdn.test": picture,
    });

    const data = { url: `https://clips.twitch.tv/${twitchId}` };
    const res = await share({ type: "clip", data }, ownerToken);
    assert.equal(res.status, 200);
    assert.equal(urls[1], thumbnail);
    assert.equal(content.mock.callCount(), 1);
  });

  it("publishes without a picture when the thumbnail fails", async () => {
    const html = () => Response.json({});
    const saved = { type: "clip", data: { ...medal, image: null } };

    mockPosts();
    const upload = mockUpload();
    mockSites({ "medal.tv": oembed, "cdn.test": html });
    const broken = await share(medalClip, ownerToken);
    assert.deepEqual(broken.data.content, saved);
    assert.equal(upload.mock.callCount(), 0);

    mock.restoreAll();
    mockPosts();
    mockUpload(new Error("full"));
    mockSites({ "medal.tv": oembed, "cdn.test": picture });
    const full = await share(medalClip, ownerToken);
    assert.deepEqual(full.data.content, saved);
  });

  it("does not publish clips that do not exist", async () => {
    const { create } = mockPosts();
    mockSites({});

    const res = await share(medalClip, ownerToken);
    assert.equal(res.status, 502);
    assert.equal(create.mock.callCount(), 0);
  });

  it("rejects other links without visiting them", async () => {
    const { create } = mockPosts();
    const urls = mockSites({});

    const broken = [null, {}, { url: 1 }, { url: "http://127.0.0.1/admin" }];
    for (const data of broken) {
      const res = await share({ type: "clip", data }, ownerToken);
      assert.equal(res.status, 400);
    }
    assert.equal(create.mock.callCount(), 0);
    assert.equal(urls.length, 0);
  });

  it("deletes the thumbnail with the post", async () => {
    mock.method(postService, "delete", async () => true);
    const remove = mock.method(files, "deleteFile", async () => ({
      error: null,
    }));

    for (const image of ["f1", null]) {
      const content = [{ type: "clip", data: { ...medal, image } }];
      const find = mock.method(postService, "find", ok({ ...post, content }));

      const res = await call("DELETE", `/posts/${resource}`, ownerToken);
      assert.equal(res.status, 200);
      find.mock.restore();
    }
    assert.equal(remove.mock.callCount(), 1);
    assert.deepEqual(remove.mock.calls[0].arguments, ["f1", "images"]);
  });
});

describe("music", () => {
  const sweden = { id: "s-1", title: "Sweden", artist: "C418" };
  const oembed = { title: "Sweden", author_name: "C418 - Topic" };

  const results = {
    items: [
      {
        id: { videoId: "s-1" },
        snippet: { title: "Sweden", channelTitle: "C418 - Topic" },
      },
      {
        id: { videoId: "r-1" },
        snippet: {
          title: "Rock &amp; Roll &#39;n&#39; &amp;lt;",
          channelTitle: "A",
        },
      },
    ],
  };

  const mockYouTube = (search: any, video: any) => {
    const urls: URL[] = [];
    const realFetch = globalThis.fetch;

    mock.method(globalThis, "fetch", async (input: any, init: any) => {
      if (String(input).startsWith(url)) return realFetch(input, init);

      const target = new URL(String(input));
      urls.push(target);
      const isSearch = target.host === "www.googleapis.com";
      const data = isSearch ? search : video;
      return new Response(JSON.stringify(data), { status: data ? 200 : 403 });
    });

    return urls;
  };

  const search = (text: string) =>
    call("GET", `/music?text=${encodeURIComponent(text)}`, ownerToken);

  it("searches songs and remembers the results", async () => {
    const urls = mockYouTube(results, null);

    const res = await search(" Sweden C418 ");
    assert.equal(res.status, 200);
    assert.deepEqual(res.data, [
      sweden,
      { id: "r-1", title: "Rock & Roll 'n' &lt;", artist: "A" },
    ]);

    const again = await search("sweden c418");
    assert.deepEqual(again.data, res.data);
    assert.equal(urls.length, 1);

    const params = urls[0].searchParams;
    assert.equal(params.get("q"), "Sweden C418");
    assert.equal(params.get("videoCategoryId"), "10");
    assert.equal(params.get("videoEmbeddable"), "true");
  });

  it("does not remember a failed search", async () => {
    mockYouTube(null, null);
    assert.equal((await search("subwoofer")).status, 502);

    mock.restoreAll();
    mockYouTube(results, null);
    assert.equal((await search("subwoofer")).status, 200);
  });

  it("finds pasted links without spending a search", async () => {
    const urls = mockYouTube(null, oembed);

    const res = await search("https://music.youtube.com/watch?v=s-1&si=x");
    assert.deepEqual(res.data, [sweden]);
    assert.equal(urls.length, 1);
    assert.equal(urls[0].host, "www.youtube.com");

    const broken = ["", " ", "https://medal.tv/clips/m1", "http://127.0.0.1/"];
    for (const text of broken) assert.equal((await search(text)).status, 400);
    assert.equal(urls.length, 1);

    mock.restoreAll();
    mockYouTube(null, null);
    assert.equal((await search("https://youtu.be/gone")).status, 404);
  });

  it("takes the title from YouTube and not from the client", async () => {
    const { content } = mockPosts();
    mockYouTube(null, oembed);

    const data = { id: "s-1", start: 45, seconds: 15, title: "x", end: 999 };
    const res = await share({ type: "music", data }, ownerToken);
    assert.equal(res.status, 200);

    const saved = { type: "music", data: { ...sweden, start: 45, end: 60 } };
    assert.deepEqual(res.data.content, saved);
    assert.deepEqual(content.mock.calls[0].arguments, [resourceId, saved]);
  });

  it("rejects broken music before saving", async () => {
    const { create } = mockPosts();
    const urls = mockYouTube(null, null);

    const broken = [
      null,
      { id: "../s", start: 0, seconds: 15 },
      { id: 1, start: 0, seconds: 15 },
      { id: "s-1", start: -1, seconds: 15 },
      { id: "s-1", start: 1.5, seconds: 15 },
      { id: "s-1", start: "0", seconds: 15 },
      { id: "s-1", start: 0, seconds: 300 },
    ];
    for (const data of broken) {
      const res = await share({ type: "music", data }, ownerToken);
      assert.equal(res.status, 400);
    }
    assert.equal(urls.length, 0);

    const data = { id: "gone", start: 0, seconds: 15 };
    const gone = await share({ type: "music", data }, ownerToken);
    assert.equal(gone.status, 502);
    assert.equal(create.mock.callCount(), 0);
  });
});

describe("polls", () => {
  const hour = 60 * 60 * 1000;
  const later = new Date(Date.now() + hour).toISOString();
  const before = new Date(Date.now() - hour).toISOString();

  const options = ["Jett", "Reyna", "Sage"];
  const votes = [
    { id_user: strangerId, option: 1 },
    { id_user: resourceId, option: 1 },
  ];

  const poll = (endsAt: string, extra = {}) => ({
    ...post,
    content: [{ type: "poll", data: { options, endsAt } }],
    votes,
    ...extra,
  });

  const vote = (option: any, token = ownerToken) =>
    call("POST", "/social/vote", token, { postId: resource, option });

  const mockVote = (data: any) => {
    mock.method(postService, "find", ok(data));
    return mock.method(socialService, "vote", async () => true);
  };

  it("sets the end date and drops extra fields", async () => {
    const { content } = mockPosts();

    const data = { options: [" Jett ", "Reyna"], days: 3, endsAt: before };
    const res = await share({ type: "poll", data }, ownerToken);
    assert.equal(res.status, 200);

    const [, saved]: any[] = content.mock.calls[0].arguments;
    assert.deepEqual(Object.keys(saved.data), ["options", "endsAt"]);
    assert.deepEqual(saved.data.options, ["Jett", "Reyna"]);

    const left = Date.parse(saved.data.endsAt) - Date.now();
    assert.ok(Math.abs(left - 72 * hour) < 10_000);
    assert.equal(res.data.content.data.total, 0);
  });

  it("rejects broken polls before saving", async () => {
    const { create } = mockPosts();

    const broken = [
      null,
      { options, days: 2 },
      { options, days: "3" },
      { options: "ab", days: 1 },
      { options: ["a"], days: 1 },
      { options: ["a", "b", "c", "d", "e"], days: 1 },
      { options: ["a", " "], days: 1 },
      { options: ["a", " A "], days: 1 },
      { options: ["a", 1], days: 1 },
      { options: ["a", "b".repeat(41)], days: 1 },
    ];
    for (const data of broken) {
      const res = await share({ type: "poll", data }, ownerToken);
      assert.equal(res.status, 400);
    }

    const body = new FormData();
    const content = { type: "poll", data: { options, days: 1 } };
    body.append("text", " ");
    body.append("content", JSON.stringify(content));
    const silent = await call("POST", "/posts", ownerToken, body);
    assert.equal(silent.status, 400);
    assert.equal(create.mock.callCount(), 0);
  });

  it("hides the results until you vote or it ends", async () => {
    const path = "/posts/list/feed?page=0&limit=10";
    const read = async (token?: string) => {
      const res = await call("GET", path, token);
      assert.equal(res.data[0].votes, undefined);
      assert.ok(!JSON.stringify(res.data).includes(strangerId));

      const { total, voted, results } = res.data[0].content.data;
      return [total, voted, results];
    };

    const list = mock.method(postService, "list", ok([poll(later)]));
    assert.deepEqual(await read(), [2, null, null]);
    assert.deepEqual(await read(ownerToken), [2, null, null]);
    assert.deepEqual(await read(strangerToken), [2, 1, [0, 2, 0]]);

    list.mock.restore();
    mock.method(postService, "list", ok([poll(before)]));
    assert.deepEqual(await read(), [2, null, [0, 2, 0]]);
  });

  it("votes as the session user and lets them change it", async () => {
    const save = mockVote(poll(later));

    const first = await vote(0);
    assert.equal(first.status, 200);
    assert.deepEqual(first.data.results, [1, 2, 0]);
    assert.deepEqual(save.mock.calls[0].arguments, [ownerId, resourceId, 0]);

    const changed = await vote(2, strangerToken);
    assert.deepEqual([changed.data.total, changed.data.voted], [2, 2]);
    assert.deepEqual(changed.data.results, [0, 1, 1]);
  });

  it("rejects votes that do not count", async () => {
    const open = mockVote(poll(later));
    for (const option of [3, -1, 0.5, "0", "length", null, undefined]) {
      const res = await vote(option);
      assert.equal(res.status, 400);
    }
    assert.equal(open.mock.callCount(), 0);

    mock.restoreAll();
    const closed = mockVote(poll(before));
    assert.equal((await vote(0)).status, 403);
    assert.equal(closed.mock.callCount(), 0);

    mock.restoreAll();
    const other = mockVote(post);
    assert.equal((await vote(0)).status, 400);
    assert.equal(other.mock.callCount(), 0);
  });

  it("cannot be edited once someone voted", async () => {
    const update = mock.method(postService, "update", async () => true);
    const edit = () =>
      call("PUT", `/posts/${resource}`, ownerToken, { text: "wp" });

    const find = mock.method(postService, "find", ok(poll(later)));
    assert.equal((await edit()).status, 403);
    assert.equal(update.mock.callCount(), 0);

    find.mock.restore();
    mock.method(postService, "find", ok(poll(later, { votes: [] })));
    assert.equal((await edit()).status, 200);
  });
});

describe("push", () => {
  const endpoint = "https://fcm.googleapis.com/fcm/send/device";
  const p256dh = Buffer.alloc(65, 4).toString("base64url");
  const auth = Buffer.alloc(16, 1).toString("base64url");
  const subscription = { endpoint, keys: { p256dh, auth } };

  it("saves and deletes devices as the session user", async () => {
    const save = mock.method(pushService, "save", async () => true);
    const remove = mock.method(pushService, "delete", async () => true);

    const body = { ...subscription, userId: owner, user_id: ownerId };
    const saved = await call("POST", "/push", strangerToken, body);
    assert.equal(saved.status, 200);
    assert.deepEqual(save.mock.calls[0].arguments, [strangerId, subscription]);

    await call("DELETE", "/push", strangerToken, body);
    assert.deepEqual(remove.mock.calls[0].arguments, [strangerId, endpoint]);
  });

  it("only accepts real push services and keys", async () => {
    const save = mock.method(pushService, "save", async () => true);

    const endpoints = [
      "http://fcm.googleapis.com/x",
      "https://fcm.googleapis.com:8080/x",
      "https://fcm.googleapis.com.evil.com/x",
      "https://evil.com/fcm.googleapis.com",
      "https://evilpush.apple.com/x",
      "https://fcm.googleapis.com@evil.com/x",
      "https://127.0.0.1/x",
      "nope",
      null,
    ];
    const bodies = [
      ...endpoints.map((endpoint) => ({ ...subscription, endpoint })),
      { endpoint },
      { endpoint, keys: { p256dh, auth: "short" } },
      { endpoint, keys: { p256dh: auth, auth } },
    ];

    for (const body of bodies) {
      const res = await call("POST", "/push", ownerToken, body);
      assert.equal(res.status, 400);
    }
    assert.equal(save.mock.callCount(), 0);
  });

  it("notifies replies and follows, but not likes", async () => {
    const send = mock.method(pushService, "send", async () => {});
    const reply = { ...alert, post: { id: resourceId, text: "buena" } };
    mockPosts();
    mock.method(postService, "find", ok(post));
    mock.method(alertService, "create", ok(reply));
    mock.method(socialService, "isBlocked", async () => false);
    mock.method(socialService, "uninteract", async () => true);
    mock.method(socialService, "interact", async () => true);
    mock.method(socialService, "unfollow", async () => true);
    mock.method(socialService, "follow", async () => true);

    const like = { postId: resource };
    await call("POST", "/social/interact/liked", strangerToken, like);
    assert.equal(send.mock.callCount(), 0);

    const comment = () => {
      const body = new FormData();
      body.append("text", "buena");
      body.append("content", "null");
      body.append("parentId", resource);
      return body;
    };
    await call("POST", "/posts", ownerToken, comment());
    assert.equal(send.mock.callCount(), 0);

    await call("POST", "/posts", strangerToken, comment());
    const [receivers, notification]: any[] = send.mock.calls[0].arguments;
    assert.deepEqual(receivers, [ownerId]);
    assert.equal(notification.title, "Sam te respondió");
    assert.equal(notification.body, "buena");
    assert.equal(notification.url, `/p/${resource}`);

    const follow = { followedId: owner };
    await call("POST", "/social/follow", strangerToken, follow);
    const [followed, { url }]: any[] = send.mock.calls[1].arguments;
    assert.deepEqual([followed, url], [[ownerId], `/u/${owner}`]);
  });

  it("notifies the other members of a party", async () => {
    const send = mock.method(pushService, "send", async () => {});
    const content = "a".repeat(5000);
    const message = { id: resourceId, party_id: resourceId, user_id: ownerId };
    const members = [user, { ...user, id: strangerId }];
    const party = {
      id: resourceId,
      party_members: members.map((data) => ({ data })),
    };
    mock.method(inboxService, "isMember", async () => true);
    mock.method(inboxService, "send", ok({ ...message, content, user }));
    mock.method(inboxService, "find", ok(party));

    const body = { party_id: resource, content, type: "text" };
    const res = await call("POST", "/messages", ownerToken, body);
    assert.equal(res.status, 200);

    const [receivers, notification]: any[] = send.mock.calls[0].arguments;
    assert.deepEqual(receivers, [strangerId]);
    assert.equal(notification.url, `/party/${resource}`);
    assert.ok(notification.body.length < 200);
  });

  it("encrypts, forgets expired devices and survives failures", async () => {
    const device = createECDH("prime256v1");
    const keys = { p256dh: device.generateKeys("base64url"), auth };
    const statuses: Record<string, number> = { gone: 410, down: 500, ok: 201 };
    const devices = Object.keys(statuses).map((name) => ({
      endpoint: `https://fcm.googleapis.com/${name}`,
      keys,
    }));

    const bodies: string[] = [];
    const request = (options: any, callback: any) => {
      const res: any = new EventEmitter();
      const req: any = new EventEmitter();
      res.statusCode = statuses[options.path.slice(1)];
      req.write = (body: Buffer) => bodies.push(body.toString("latin1"));
      req.end = () => {
        callback(res);
        res.emit("end");
      };
      return req;
    };

    mock.method(console, "error", () => {});
    mock.method(https, "request", request as any);
    mock.method(pushService, "list", ok(devices));
    const expire = mock.method(pushService, "expire", async () => true);

    const body = "mensaje privado";
    const notification = { title: "gg", body, url: "/home", tag: "gg" };
    await pushService.send([ownerId], notification);

    assert.equal(bodies.length, 3);
    assert.ok(bodies.every((sent) => !sent.includes(body)));
    assert.deepEqual(
      expire.mock.calls.map((call) => call.arguments[0]),
      [devices[0].endpoint],
    );
  });
});

describe("sockets", () => {
  const connect = async (token?: string) => {
    const path = `${url}/socket.io/?EIO=4&transport=polling`;
    const open = await (await fetch(path)).text();
    const { sid } = JSON.parse(open.slice(1));

    const emit = async (packet: string) => {
      await fetch(`${path}&sid=${sid}`, { method: "POST", body: packet });
    };

    await emit(`40${JSON.stringify({ token })}`);
    const reply = await (await fetch(`${path}&sid=${sid}`)).text();

    return { reply, emit };
  };

  const isInRoom = async (room: string) => {
    await new Promise((resolve) => setTimeout(resolve, 50));
    return io.sockets.adapter.rooms.has(room);
  };

  it("rejects connections without a valid token", async () => {
    const anonymous = await connect();
    const forged = await connect(ownerToken + "x");

    assert.match(anonymous.reply, /Unauthorized/);
    assert.match(forged.reply, /Unauthorized/);
  });

  it("only lets members join a party", async () => {
    const isMember = async (_party: string, id: string) => id === ownerId;
    mock.method(inboxService, "isMember", isMember);
    const join = `42["join_party",{"partyId":"${resource}"}]`;

    const outsider = await connect(strangerToken);
    await outsider.emit(join);
    assert.equal(await isInRoom(stranger), true);
    assert.equal(await isInRoom(resource), false);

    const member = await connect(ownerToken);
    await member.emit(join);
    assert.equal(await isInRoom(resource), true);
  });

  it("does not notify who is already reading the party", async () => {
    const send = mock.method(pushService, "send", async () => {});
    const message = { id: resourceId, party_id: resourceId, content: "gg" };
    const reader = { ...user, id: strangerId };
    const party = {
      id: resourceId,
      party_members: [{ data: user }, { data: reader }],
    };
    mock.method(inboxService, "isMember", async () => true);
    mock.method(
      inboxService,
      "send",
      ok({ ...message, user_id: ownerId, user }),
    );
    mock.method(inboxService, "find", ok(party));

    const body = { party_id: resource, content: "gg", type: "text" };
    const receivers = async () => {
      await call("POST", "/messages", ownerToken, body);
      return send.mock.calls.at(-1)!.arguments[0 as never];
    };

    const member = await connect(strangerToken);
    await member.emit(`42["join_party",{"partyId":"${resource}"}]`);
    assert.equal(await isInRoom(resource), true);
    assert.deepEqual(await receivers(), []);

    await member.emit(`42["visibility",{"hidden":true}]`);
    assert.deepEqual(await receivers(), [strangerId]);

    await member.emit(`42["visibility",{"hidden":false}]`);
    assert.deepEqual(await receivers(), []);
  });

  it("survives malformed party events", async () => {
    const member = await connect(ownerToken);
    await member.emit(`42["visibility"]`);
    await member.emit(`42["leave_party"]`);
    await member.emit(`42["join_party",{"partyId":"!!"}]`);
    assert.equal(await isInRoom("!!"), false);
  });
});

describe("riot id", () => {
  const riotId = { puuid: "puuid", gameName: "Picafresa", tagLine: "wtsam" };
  const linked = { ...user, riotId };

  it("updates the Riot ID when it changed in Riot", async () => {
    mock.method(userService, "find", ok(linked));
    const update = mock.method(userService, "update", ok(linked));
    mock.method(ValService.prototype, "account", async () => ({
      puuid: "puuid",
      gameName: "Sam",
      tagLine: "mx1",
    }));

    const res = await call("POST", `/users/refresh/${ownerToken}`);
    await new Promise((resolve) => setImmediate(resolve));

    assert.equal(res.status, 200);
    assert.deepEqual(update.mock.calls[0].arguments, [
      ownerId,
      { riotId: { puuid: "puuid", gameName: "Sam", tagLine: "mx1" } },
    ]);
  });

  it("leaves it alone when Riot fails or nothing changed", async () => {
    mock.method(userService, "find", ok(linked));
    const update = mock.method(userService, "update", ok(linked));
    const account = mock.method(ValService.prototype, "account", async () => {
      return null;
    });

    await call("POST", `/users/refresh/${ownerToken}`);
    account.mock.mockImplementation(async () => riotId);
    await call("POST", `/users/refresh/${ownerToken}`);
    await new Promise((resolve) => setImmediate(resolve));

    assert.equal(account.mock.callCount(), 2);
    assert.equal(update.mock.callCount(), 0);
  });
});
