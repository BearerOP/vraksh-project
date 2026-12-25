process.env.JWT_ACCESS_SECRET = "test-access-secret";
process.env.CLOUDINARY_API_SECRET = "test-cloudinary-secret";

const request = require("supertest");
const jwt = require("jsonwebtoken");
const mongoose = require("mongoose");

jest.mock("../config/db", () => jest.fn());
jest.mock("../utils/emailService", () => ({ sendEmail: jest.fn() }));

const app = require("../server");
const User = require("../models/User");
const Branch = require("../models/Branch");
const BranchItem = require("../models/BranchItem");
const RefreshToken = require("../models/RefreshToken");

const SECRET = process.env.JWT_ACCESS_SECRET;
const bearer = (user) =>
  `Bearer ${jwt.sign({ userId: user._id }, SECRET, { expiresIn: "15m" })}`;

const makeTree = async (user, name) => {
  const branch = await Branch.create({
    userId: user._id,
    name,
    description: "d",
  });
  const items = await BranchItem.create([
    { branchId: branch._id, title: "one", url: "https://one.test", index: 0 },
    { branchId: branch._id, title: "two", url: "https://two.test", index: 1 },
  ]);
  branch.items = items.map((item) => item._id);
  await branch.save();
  return { branch, items };
};

let owner, stranger, tree, strangerTree;

beforeEach(async () => {
  owner = await User.create({ username: "owner", email: "owner@test.com" });
  stranger = await User.create({ username: "other", email: "other@test.com" });
  tree = await makeTree(owner, "ownertree");
  strangerTree = await makeTree(stranger, "strangertree");
});

const call = (method, path, user, body) =>
  request(app)
    [method](`/api${path}`)
    .set("Authorization", bearer(user))
    .send(body);

describe("A tree can only be used by its owner", () => {
  const routes = [
    ["read the tree", "get", () => `/branch/${tree.branch._id}`],
    [
      "change the tree",
      "put",
      () => `/branch/${tree.branch._id}`,
      { description: "hacked" },
    ],
    ["delete the tree", "delete", () => `/branch/${tree.branch._id}`],
    ["list its links", "get", () => `/branch/${tree.branch._id}/items`],
    ["read a link", "get", () => `/branch/item/${tree.items[0]._id}`],
    [
      "add a link",
      "post",
      () => `/branch/${tree.branch._id}/item`,
      { title: "x", url: "https://x.test" },
    ],
    [
      "change a link",
      "put",
      () => `/branch/item/${tree.items[0]._id}`,
      { url: "https://evil.test" },
    ],
    [
      "delete a link",
      "delete",
      () => `/branch/${tree.branch._id}/${tree.items[0]._id}`,
    ],
    [
      "reorder its links",
      "put",
      () => `/branch/reorder/${tree.branch._id}`,
      { itemIds: [] },
    ],
  ];

  it.each(routes)("a stranger cannot %s", async (...row) => {
    // Rest arguments, because Jest fills a missing named one with `done`.
    const [, method, path, body] = row;
    const res = await call(method, path(), stranger, body);

    expect(res.statusCode).toBe(404);
    const branch = await Branch.findById(tree.branch._id);
    expect(branch.description).toBe("d");
    expect(branch.items).toHaveLength(2);
    const item = await BranchItem.findById(tree.items[0]._id);
    expect(item.url).toBe("https://one.test");
  });

  it("a stranger cannot delete a link by going through their own tree", async () => {
    const path = `/branch/${strangerTree.branch._id}/${tree.items[0]._id}`;
    await call("delete", path, stranger);
    expect(await BranchItem.findById(tree.items[0]._id)).not.toBeNull();
  });

  it("a stranger cannot pull someone's links into their own tree", async () => {
    const path = `/branch/reorder/${strangerTree.branch._id}`;
    const res = await call("put", path, stranger, {
      itemIds: [tree.items[1]._id],
    });
    expect(res.statusCode).toBe(400);
    expect((await BranchItem.findById(tree.items[1]._id)).index).toBe(1);
  });

  it("an id that is not an id is not found", async () => {
    const res = await call("put", "/branch/nonsense", owner, {
      description: "x",
    });
    expect(res.statusCode).toBe(404);
  });
});

describe("The owner keeps full use of a tree", () => {
  it("changes it, without being able to give it away", async () => {
    const res = await call("put", `/branch/${tree.branch._id}`, owner, {
      description: "new",
      linkBorderSize: 3,
      backgroundImageUrl: null,
      userId: stranger._id,
      items: [],
    });
    expect(res.statusCode).toBe(200);
    const branch = await Branch.findById(tree.branch._id);
    expect(branch.description).toBe("new");
    expect(branch.linkBorderSize).toBe("3");
    expect(String(branch.userId)).toBe(String(owner._id));
    expect(branch.items).toHaveLength(2);
  });

  it("can clear the bio, and keeps the other changes in the same save", async () => {
    const res = await call("put", `/branch/${tree.branch._id}`, owner, {
      name: "renamed",
      description: "",
    });
    expect(res.statusCode).toBe(200);
    expect(res.body.data).toMatchObject({ name: "renamed", description: "" });
    const branch = await Branch.findById(tree.branch._id);
    expect(branch.description).toBe("");
  });

  it("can have a tree that never had a bio", async () => {
    const branch = await Branch.create({ userId: owner._id, name: "nobio" });
    expect(branch.description).toBe("");
  });

  it("can send its own name, but not one that is taken", async () => {
    const path = `/branch/${tree.branch._id}`;
    expect(
      (await call("put", path, owner, { name: "ownertree" })).statusCode,
    ).toBe(200);
    expect(
      (await call("put", path, owner, { name: "renamed" })).statusCode,
    ).toBe(200);
    const taken = await call("put", path, owner, { name: "strangertree" });
    expect(taken.statusCode).toBe(400);
    expect(taken.body.message).toBe("This username is already taken!");
  });

  it("adds, changes, reorders and deletes links", async () => {
    const added = await call("post", `/branch/${tree.branch._id}/item`, owner, {
      title: "three",
      url: "https://three.test",
      branchId: strangerTree.branch._id,
    });
    expect(added.statusCode).toBe(201);
    expect(added.body.data).toHaveLength(3);

    const [one, two] = tree.items;
    const changed = await call("put", `/branch/item/${one._id}`, owner, {
      id: one._id,
      title: "first",
      active: false,
      branchId: strangerTree.branch._id,
    });
    expect(changed.body.data).toMatchObject({ title: "first", active: false });
    expect(changed.body.data.branchId).toBe(String(tree.branch._id));

    // A link missing from the list, added in another tab say, is not lost.
    const order = await call(
      "put",
      `/branch/reorder/${tree.branch._id}`,
      owner,
      {
        itemIds: [two._id, one._id],
      },
    );
    expect(order.statusCode).toBe(200);
    expect(order.body.data).toHaveLength(3);
    expect(order.body.data.slice(0, 2)).toEqual([
      String(two._id),
      String(one._id),
    ]);

    const removed = await call(
      "delete",
      `/branch/${tree.branch._id}/${one._id}`,
      owner,
    );
    expect(removed.body.data).toHaveLength(2);
    expect(await BranchItem.findById(one._id)).toBeNull();
  });
});

describe("GET /api/auth/refresh", () => {
  const refresh = (token) =>
    request(app)
      .get("/api/auth/refresh")
      .set("Authorization", `Bearer ${token}`);

  beforeEach(() => RefreshToken.create({ userId: owner._id, token: "stored" }));

  it.each([
    [
      "signed with another secret",
      () => jwt.sign({ userId: owner._id }, "wrong"),
    ],
    [
      "not signed at all",
      () => jwt.sign({ userId: owner._id }, null, { algorithm: "none" }),
    ],
    ["not a token", () => "nonsense"],
  ])("refuses a token that is %s", async (_, token) => {
    const res = await refresh(token());
    expect(res.statusCode).toBe(401);
    expect(res.body.data).toBeUndefined();
  });

  it("renews an expired token that this server signed", async () => {
    const res = await refresh(
      jwt.sign({ userId: owner._id }, SECRET, { expiresIn: -60 }),
    );
    expect(res.statusCode).toBe(200);
    expect(jwt.verify(res.body.data.access_token, SECRET).userId).toBe(
      String(owner._id),
    );
  });

  it("does not renew an expired token without a stored session", async () => {
    const res = await refresh(
      jwt.sign({ userId: stranger._id }, SECRET, { expiresIn: -60 }),
    );
    expect(res.statusCode).toBe(401);
  });

  it("returns a token that is still valid", async () => {
    const token = jwt.sign({ userId: owner._id }, SECRET, { expiresIn: "15m" });
    expect((await refresh(token)).body.data.access_token).toBe(token);
  });
});

describe("POST /api/cloudinary-signature", () => {
  const sign = (user, public_id, upload_preset = "bg_preset") =>
    call("post", "/cloudinary-signature", user, { public_id, upload_preset });

  it("signs uploads for the user's own tree and for a free name", async () => {
    expect(
      (await sign(owner, "vraksh/ownertree-profile")).body.signature,
    ).toBeTruthy();
    expect((await sign(owner, "vraksh/ownertree-bg")).statusCode).toBe(200);
    expect((await sign(owner, "vraksh/brand_new-profile")).statusCode).toBe(
      200,
    );
  });

  it("refuses to replace the images of someone else's tree", async () => {
    expect((await sign(stranger, "vraksh/ownertree-profile")).statusCode).toBe(
      403,
    );
    expect((await sign(stranger, "vraksh/ownertree-bg")).statusCode).toBe(403);
  });

  it("refuses any other file or preset", async () => {
    expect((await sign(owner, "somewhere/else")).statusCode).toBe(400);
    expect((await sign(owner, { $ne: null })).statusCode).toBe(400);
    expect(
      (await sign(owner, "vraksh/ownertree-profile", "other")).statusCode,
    ).toBe(400);
  });
});
