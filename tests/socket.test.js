
const { io } = require("socket.io-client");
const server = require("../server/server");

let client;

beforeAll((done) => {
  const srv = server.listen(() => {
    const port = srv.address().port;
    client = io(`http://localhost:${port}`);
    client.on("connect", done);
  });
});

afterAll(() => {
  client.close();
  server.close();
});

test("chat message echo", (done) => {
  client.emit("chat message", "hello");

  client.on("chat message", (msg) => {
    expect(msg).toBe("hello");
    done();
  });
});
