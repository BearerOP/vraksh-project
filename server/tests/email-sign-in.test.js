process.env.JWT_ACCESS_SECRET = "test-access-secret";
process.env.JWT_REFRESH_SECRET = "test-refresh-secret";
process.env.FRONTEND_URL = "https://site.test";

const request = require("supertest");
const jwt = require("jsonwebtoken");

jest.mock("../config/db", () => jest.fn());
jest.mock("../utils/emailService", () => ({ sendEmail: jest.fn() }));

const { sendEmail } = require("../utils/emailService");
const app = require("../server");
const User = require("../models/User");
const RefreshToken = require("../models/RefreshToken");

const EMAIL = "asha@test.com";
const send = (email = EMAIL) =>
  request(app).post("/api/send-magic-link").send({ email });
const verify = (body) => request(app).post("/api/verify-magic-link").send(body);

const lastEmail = () => {
  const { html } = sendEmail.mock.calls.at(-1)[0];
  return {
    code: html.match(/<strong>(\d{6})</)[1],
    token: html.match(/#token=([0-9a-f]{64})"/)[1],
    html,
  };
};
const wrong = (code) => (code === "111111" ? "222222" : "111111");
/** Moves every earlier email back in time. */
const wait = async (ms) => {
  const user = await User.findOne({ email: EMAIL }).select("+authSends");
  user.authSends = user.authSends.map((date) => new Date(date - ms));
  await user.save();
};

beforeEach(() => sendEmail.mockReset());

describe("Signing in", () => {
  it("works with the emailed code, and the session can be renewed", async () => {
    expect((await send()).statusCode).toBe(200);
    const res = await verify({ email: EMAIL, code: lastEmail().code });

    expect(res.statusCode).toBe(200);
    const user = await User.findOne({ email: EMAIL });
    const { userId } = jwt.verify(res.body.token, "test-access-secret");
    expect(userId).toBe(String(user._id));
    expect(await RefreshToken.countDocuments({ userId })).toBe(1);
  });

  it("works with the emailed link, which opens the code page", async () => {
    await send();
    const { token, html } = lastEmail();
    expect(html).toContain("https://site.test/auth/magic-link#token=");
    expect((await verify({ token })).statusCode).toBe(200);
  });

  it("works once, by either way in", async () => {
    await send();
    const { code, token } = lastEmail();
    expect((await verify({ email: EMAIL, code })).statusCode).toBe(200);
    expect((await verify({ email: EMAIL, code })).statusCode).toBe(400);
    expect((await verify({ token })).statusCode).toBe(400);
  });

  it("works once when used twice at the same moment", async () => {
    await send();
    const { token } = lastEmail();
    const results = await Promise.all([verify({ token }), verify({ token })]);
    expect(results.map((r) => r.statusCode).sort()).toEqual([200, 400]);
  });
});

describe("Guessing", () => {
  it("a code does not work for another email address", async () => {
    await send();
    const { code } = lastEmail();
    await send("other@test.com");
    if (lastEmail().code === code) return;
    const res = await verify({ email: "other@test.com", code });
    expect(res.statusCode).toBe(400);
    expect((await verify({ code })).statusCode).toBe(400);
  });

  it("stops after five wrong codes, but the link still works", async () => {
    await send();
    const { code, token } = lastEmail();
    for (let i = 0; i < 5; i++)
      await verify({ email: EMAIL, code: wrong(code) });
    expect((await verify({ email: EMAIL, code })).statusCode).toBe(400);
    expect((await verify({ token })).statusCode).toBe(200);
  });

  it("counts guesses sent at the same moment", async () => {
    await send();
    const { code } = lastEmail();
    await Promise.all(
      Array.from({ length: 12 }, () =>
        verify({ email: EMAIL, code: wrong(code) }),
      ),
    );
    const user = await User.findOne({ email: EMAIL }).select("+authTries");
    expect(user.authTries).toBe(5);
    expect((await verify({ email: EMAIL, code })).statusCode).toBe(400);
  });

  it("refuses an expired code and link", async () => {
    await send();
    const { code, token } = lastEmail();
    await User.updateOne({ email: EMAIL }, { authKeyExpire: new Date(0) });
    expect((await verify({ email: EMAIL, code })).statusCode).toBe(400);
    expect((await verify({ token })).statusCode).toBe(400);
  });

  it("refuses database queries in place of text", async () => {
    await send();
    const any = { $ne: null };
    const { code } = lastEmail();
    expect((await verify({ email: any, code })).statusCode).toBe(400);
    expect((await verify({ email: EMAIL, code: any })).statusCode).toBe(400);
    expect((await verify({ token: any })).statusCode).toBe(400);
    expect((await verify({})).statusCode).toBe(400);
    expect((await send(any)).statusCode).toBe(400);
  });
});

describe("Sending", () => {
  it("sends one email a minute, and the first one keeps working", async () => {
    await send();
    const { code } = lastEmail();
    expect((await send()).statusCode).toBe(429);
    expect(sendEmail).toHaveBeenCalledTimes(1);
    expect((await verify({ email: EMAIL, code })).statusCode).toBe(200);
  });

  it("sends one email for requests made at the same moment", async () => {
    await User.create({ email: EMAIL, username: "asha" });
    await Promise.all([send(), send(), send(), send()]);
    expect(sendEmail).toHaveBeenCalledTimes(1);
  });

  it("sends at most five emails an hour", async () => {
    for (let i = 0; i < 5; i++) {
      expect((await send()).statusCode).toBe(200);
      await wait(2 * 60 * 1000);
    }
    expect((await send()).statusCode).toBe(429);
    await wait(60 * 60 * 1000);
    expect((await send()).statusCode).toBe(200);
  });

  it("a new email replaces the old code and gives five new tries", async () => {
    await send();
    const first = lastEmail();
    for (let i = 0; i < 5; i++)
      await verify({ email: EMAIL, code: wrong(first.code) });
    await wait(2 * 60 * 1000);
    await send();
    expect((await verify({ token: first.token })).statusCode).toBe(400);
    const { code } = lastEmail();
    expect((await verify({ email: EMAIL, code })).statusCode).toBe(200);
  });
});

it("never logs a code or a token", async () => {
  const logs = ["log", "error", "warn"].map((name) =>
    jest.spyOn(console, name).mockImplementation(() => {}),
  );
  await send();
  const { code, token } = lastEmail();
  await verify({ email: EMAIL, code: wrong(code) });
  await verify({ email: EMAIL, code });
  const logged = JSON.stringify(logs.flatMap((spy) => spy.mock.calls));
  logs.forEach((spy) => spy.mockRestore());
  expect(logged).not.toContain(code);
  expect(logged).not.toContain(token);
});
