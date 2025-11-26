const API_BASE_URL = "http://localhost:3000";

const eventSource = new EventSource(`${API_BASE_URL}/events`);

const headers = {
  "Content-Type": "application/json",
};

// eventSource.onmessage = (event) => {
//   const { name, payload } = JSON.parse(event.data);
//   _notifyObservers(name, payload);
// };
eventSource.addEventListener("message", (e) => {
  const event = JSON.parse(e.data);
  _notifyObservers(event.name, event.payload);
});

// OBSERVER
let _observers = [];

export function subscribe(obs) {
  _observers.push(obs);
}

export function unsubscribe(observer) {
  _observers = _observers.filter((obs) => obs !== observer);
}

/**
 * @param {string} name - the name of the event
 * @param {object} payload - the payload of the event
 */
function _notifyObservers(name, payload = {}) {
  const event = {
    name,
    payload,
  };

  _observers.forEach((obs) => {
    try {
      obs(event);
    } catch (error) {
      console.error(error);
    }
  });
}

// INTERFACE / ADAPTER

// COMMANDS / SETTERS

export async function startGame() {
  fetch(`${API_BASE_URL}/start`, {
    method: "POST",
    headers,
  });
}

export async function playAgain() {
  fetch(`${API_BASE_URL}/play-again`, {
    headers,
    method: "POST",
  });
}

/**
 *
 * @param {number} playerNumber - one-based index of player
 * @param {string} direction - direction of movement (UP, DOWN, LEFT, RIGHT)
 */
export async function movePlayer(playerNumber, direction) {
  fetch(`${API_BASE_URL}/move-player`, {
    method: "POST",
    headers,
    body: JSON.stringify({
      playerNumber,
      direction,
    }),
  });
}

// GETTERS / SELECTORS / QUERIES

/**
 * @returns {Promise<string>} game status
 */
export async function getGameStatus() {
  const response = await fetch(`${API_BASE_URL}/game-status`, {
    headers,
  });
  const payload = await response.json();
  return payload.data;
}

/**
 * @returns {Promise<number>} number of points
 */
export async function getGooglePoints() {
  const response = await fetch(`${API_BASE_URL}/google-points`, {
    headers,
  });
  const payload = await response.json();
  return payload.data;
}

/**
 *
 * @param {number} playerNumber - one-based index of player
 * @returns {Promise<number>} number of points
 */
export async function getPlayerPoints(playerNumber) {
  const response = await fetch(
    `${API_BASE_URL}/player-points?playerNumber=${playerNumber}`,
    {
      headers,
    }
  );
  const payload = await response.json();
  return payload.data;
}

/**
 * @returns {Promise<{rows: number, columns: number}>} grid settings
 */
export async function getGridSettings() {
  const response = await fetch(`${API_BASE_URL}/grid-settings`, {
    headers,
  });
  const payload = await response.json();
  return payload.data;
}

/**
 * @returns {Promise<{x: number, y: number}>} position of the google
 */
export async function getGooglePosition() {
  const response = await fetch(`${API_BASE_URL}/google-position`, {
    headers,
  });
  const payload = await response.json();
  return payload.data;
}

/**
 * @param {number} playerNumber - one-based index of player
 * @returns {Promise<{x: number, y: number}>} position of the player
 */
export async function getPlayerPosition(playerNumber) {
  const response = await fetch(
    `${API_BASE_URL}/player-position?playerNumber=${playerNumber}`,
    {
      headers,
    }
  );
  const payload = await response.json();
  return payload.data;
}
