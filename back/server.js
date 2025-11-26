import express from "express";
import cors from "cors";
import {
  getGameStatus,
  getGooglePosition,
  playAgain,
  getPlayerPosition,
  getGridSettings,
  getPlayerPoints,
  getGooglePoints,
  movePlayer,
  subscribe,
  unsubscribe,
  startGame,
} from "../core/state-manager-server.js";

const app = express();

app.use(cors());
app.use(express.json());

const port = 3000;

app.get("/events", (req, res) => {
  res
    .setHeader("Content-Type", "text/event-stream")
    .setHeader("Cache-Control", "no-cache")
    .setHeader("Connection", "keep-alive");

  const observer = (e) => {
    res.write(`data: ${JSON.stringify(e)}\n\n`);
  };
  subscribe(observer);

  req.on("close", () => {
    unsubscribe(observer);
    res.end();
  });
});

app.post("/start", async (_req, res) => {
  await startGame();
  res.send(200);
});

app.post("/play-again", async (_req, res) => {
  await playAgain();
  res.send(200);
});

app.post("/move-player", async (req, res) => {
  await movePlayer(req.body.playerNumber, req.body.direction);
  res.send(200);
});

app.get("/google-points", async (_req, res) => {
  const googlePoints = await getGooglePoints();
  res.send({ data: googlePoints });
});

app.get("/player-points", async (req, res) => {
  const playerPoints = await getPlayerPoints(req.query.playerNumber);
  res.send({ data: playerPoints });
});

app.get("/game-status", async (_req, res) => {
  const gameStatus = await getGameStatus();
  res.send({ data: gameStatus });
});

app.get("/grid-settings", async (_req, res) => {
  const gridSettings = await getGridSettings();
  res.send({ data: gridSettings });
});

app.get("/google-position", async (_req, res) => {
  const googlePosition = await getGooglePosition();
  res.send({ data: googlePosition });
});

app.get("/player-position", async (req, res) => {
  const playerPosition = await getPlayerPosition(req.query.playerNumber);
  res.send({ data: playerPosition });
});

app.listen(port, () => {
  console.log(`App listening at http://localhost:${port}`);
});
