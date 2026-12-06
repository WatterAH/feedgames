import "./setup";
import assert from "node:assert/strict";
import bcryptjs from "bcryptjs";
import shortUUID from "short-uuid";
import { AddressInfo } from "node:net";
import { after, afterEach, before, describe, it, mock } from "node:test";
import { io, server } from "../src/server";
import { createAccessToken, validateToken } from "../src/libs/token";
import alertService from "../src/service/alertService";
import inboxService from "../src/service/inboxService";
import postService from "../src/service/postService";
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
    ["POST", "/social/follow"],
    ["DELETE", "/social/unFollow"],
    ["GET", "/val/auth"],
    ["DELETE", `/val/unlink/${owner}`],
    ["GET", "/val/list"],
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
    mock.method(socialService, "unfollow", async () => true);
    const follow = mock.method(socialService, "follow", async () => true);
    mock.method(alertService, "create", ok(alert));

    const body = { followerId: owner, followedId: resource };
    await call("POST", "/social/follow", strangerToken, body);
    assert.deepEqual(follow.mock.calls[0].arguments, [strangerId, resourceId]);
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

  it("survives malformed party events", async () => {
    const member = await connect(ownerToken);
    await member.emit(`42["leave_party"]`);
    await member.emit(`42["join_party",{"partyId":"!!"}]`);
    assert.equal(await isInRoom("!!"), false);
  });
});
