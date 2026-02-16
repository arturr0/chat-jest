
const express = require("express");
const http = require("http");
const path = require("path");
const { initSocket } = require("./socket");

const app = express();
const server = http.createServer(app);

initSocket(server);

const distPath = path.join(__dirname, "../client/dist");

app.use(express.static(distPath));

app.get("*", (req, res) => {
  if (!req.path.includes(".")) {
    res.sendFile(path.join(distPath, "index.html"));
  } else {
    res.status(404).end();
  }
});

const PORT = 3000;

if (require.main === module) {
  server.listen(PORT, () => console.log("Server on", PORT));
}

module.exports = server;
