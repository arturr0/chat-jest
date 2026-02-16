const { io } = require("socket.io-client");
const server = require("../server/server");

let srv;
let port;

const CLIENTS_COUNT = 100;
const TIMEOUT = 20000; // 20s

// helper do tworzenia klienta
const createClient = (port) => {
    return new Promise((resolve) => {
        const client = io(`http://localhost:${port}`, {
            transports: ["websocket"],
            forceNew: true,
            reconnection: false,
        });

        client.on("connect", () => resolve(client));
    });
};

beforeAll((done) => {
    srv = server.listen(() => {
        port = srv.address().port;
        done();
    });
});

afterAll(() => {
    srv.close();
});

test(
    "broadcast to 100 clients",
    async () => {
        const clients = [];
        let receivedCount = 0;
        const message = "load test message";

        // 1. Tworzenie klientów równolegle
        const createPromises = [];
        for (let i = 0; i < CLIENTS_COUNT; i++) {
            createPromises.push(createClient(port));
        }

        const createdClients = await Promise.all(createPromises);
        clients.push(...createdClients);

        // 2. Czekamy aż wszyscy odbiorą wiadomość
        await new Promise((resolve, reject) => {
            const timeout = setTimeout(() => {
                reject(new Error("Timeout: not all clients received message"));
            }, TIMEOUT);

            clients.forEach((client) => {
                client.on("chat message", (msg) => {
                    try {
                        expect(msg).toBe(message);
                    } catch (err) {
                        clearTimeout(timeout);
                        reject(err);
                    }

                    receivedCount++;

                    if (receivedCount === CLIENTS_COUNT) {
                        clearTimeout(timeout);
                        resolve();
                    }
                });
            });

            // 3. Emit z pierwszego klienta
            clients[0].emit("chat message", message);
        });

        // 4. Cleanup
        clients.forEach((c) => c.close());
    },
    TIMEOUT
);
