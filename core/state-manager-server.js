// variables which start with _ (underscore) are private and cannot be accessed from outside the module

import { EVENTS, GAME_STATUSES, MOVING_DIRECTIONS } from "./constants.js";

const _state = {
  gameStatus: GAME_STATUSES.SETTINGS,
  settings: {
    googleJumpIntervalMs: 4000, // in miliseconds = 4 seconds
    pointsToLose: 10,
    pointsToWin: 10,
    grid: { rows: 4, columns: 4 },
  },
  positions: {
    google: { x: 1, y: 1 },
    players: [
      { x: 2, y: 2 },
      { x: 3, y: 3 },
    ],
  },
  points: { google: 0, players: [0, 0] },
};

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

// PRIVATE

/**
 * Returns a random integer between min (inclusive) and max (inclusive).
 * The value is no lower than min (or the next integer greater than min
 * if min isn't an integer) and no greater than max (or the next integer
 * lower than max if max isn't an integer).
 * Using Math.round() will give you a non-uniform distribution!
 * @param {number} min - the minimum value
 * @param {number} max - the maximum value
 * @returns {number} a random integer between min and max
 */
function _generateRandomIntNumber(min, max) {
  min = Math.ceil(min);
  max = Math.floor(max);
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

/**
 * Jumps the google to a new position on the grid.
 * The new position is not allowed to be the same as the player's positions or the google's position.
 */
function _jumpGoogleToNewPosition() {
  const newPosition = { ..._state.positions.google };

  do {
    newPosition.x = _generateRandomIntNumber(
      0,
      _state.settings.grid.columns - 1
    );
    newPosition.y = _generateRandomIntNumber(0, _state.settings.grid.rows - 1);
  } while (
    _doesPositionMatchWithPlayer1Position(newPosition) ||
    _doesPositionMatchWithPlayer2Position(newPosition) ||
    _doesPositionMatchWithGooglePosition(newPosition)
  );

  _state.positions.google = newPosition;
}

/**
 * @param {number} playerNumber - one-based index of player
 * @returns {number} player index
 */
function _getPlayerIndexByNumber(playerNumber) {
  const playerIndex = playerNumber - 1;

  if (playerIndex < 0 || playerIndex > _state.points.players.length - 1) {
    throw new Error(`Invalid player number: ${playerNumber}`);
  }

  return playerIndex;
}

function _doesPositionMatchWithPlayer1Position(newPosition) {
  return (
    newPosition.x === _state.positions.players[0].x &&
    newPosition.y === _state.positions.players[0].y
  );
}

function _doesPositionMatchWithPlayer2Position(newPosition) {
  return (
    newPosition.x === _state.positions.players[1].x &&
    newPosition.y === _state.positions.players[1].y
  );
}

function _doesPositionMatchWithGooglePosition(newPosition) {
  return (
    newPosition.x === _state.positions.google.x &&
    newPosition.y === _state.positions.google.y
  );
}

function _isPositionInValidRange(position) {
  if (position.x < 0 || position.x >= _state.settings.grid.columns)
    return false;
  if (position.y < 0 || position.y >= _state.settings.grid.rows) return false;

  return true;
}

let googleJumpInterval;

function _catchGoogle(playerNumber) {
  const playerIndex = _getPlayerIndexByNumber(playerNumber);

  _state.points.players[playerIndex]++;
  _notifyObservers(EVENTS.SCORES_CHANGED);
  _notifyObservers(EVENTS.GOOGLE_CAUGHT);

  if (_state.points.players[playerIndex] === _state.settings.pointsToWin) {
    _state.gameStatus = GAME_STATUSES.WIN;
    _notifyObservers(EVENTS.STATUS_CHANGED);
    clearInterval(googleJumpInterval);
  } else {
    const previousPosition = _state.positions.google;
    _jumpGoogleToNewPosition();
    _notifyObservers(EVENTS.GOOGLE_JUMPED, {
      previousPosition,
      newPosition: _state.positions.google,
    });
  }
}

// INTERFACE / ADAPTER

// COMMANDS/SETTERS

export async function startGame() {
  if (_state.gameStatus !== GAME_STATUSES.SETTINGS)
    throw new Error(
      `Incorrect transition from "${_state.gameStatus}" to "${GAME_STATUSES.IN_PROGRESS}"`
    );

  _state.positions.players[0] = { x: 0, y: 0 };
  _state.positions.players[1] = {
    x: _state.settings.grid.columns - 1,
    y: _state.settings.grid.rows - 1,
  };
  _jumpGoogleToNewPosition();

  _state.points.google = 0;
  _state.points.players = [0, 0];

  googleJumpInterval = setInterval(() => {
    const previousPosition = { ..._state.positions.google };

    _jumpGoogleToNewPosition();

    _notifyObservers(EVENTS.GOOGLE_JUMPED, {
      previousPosition,
      newPosition: { ..._state.positions.google },
    });
    _notifyObservers(EVENTS.GOOGLE_RUN_AWAY);

    _state.points.google++;

    _notifyObservers(EVENTS.SCORES_CHANGED);

    if (_state.points.google === _state.settings.pointsToLose) {
      clearInterval(googleJumpInterval);
      _state.gameStatus = GAME_STATUSES.LOSE;
      _notifyObservers(EVENTS.STATUS_CHANGED);
    }
  }, _state.settings.googleJumpIntervalMs);

  _state.gameStatus = GAME_STATUSES.IN_PROGRESS;
  _notifyObservers(EVENTS.STATUS_CHANGED);
}

export async function playAgain() {
  _state.gameStatus = GAME_STATUSES.SETTINGS;
  _notifyObservers(EVENTS.STATUS_CHANGED);
}

/**
 *
 * @param {number} playerNumber - one-based index of player
 * @param {string} direction
 */
export async function movePlayer(playerNumber, direction) {
  if (_state.gameStatus !== GAME_STATUSES.IN_PROGRESS) {
    console.warn("You cannot move a player until the game has started");
    return;
  }

  const playerIndex = _getPlayerIndexByNumber(playerNumber);
  const previousPosition = { ..._state.positions.players[playerIndex] };
  const newPosition = { ..._state.positions.players[playerIndex] };

  switch (direction) {
    case MOVING_DIRECTIONS.UP:
      newPosition.y--;
      break;
    case MOVING_DIRECTIONS.DOWN:
      newPosition.y++;
      break;
    case MOVING_DIRECTIONS.LEFT:
      newPosition.x--;
      break;
    case MOVING_DIRECTIONS.RIGHT:
      newPosition.x++;
      break;
    default:
      throw new Error(`Invalid direction: ${direction}`);
  }

  const isValidPosition = _isPositionInValidRange(newPosition);
  if (!isValidPosition) return;

  const isPlayer1PositionSame =
    _doesPositionMatchWithPlayer1Position(newPosition);
  if (isPlayer1PositionSame) return;

  const isPlayer2PositionSame =
    _doesPositionMatchWithPlayer2Position(newPosition);
  if (isPlayer2PositionSame) return;

  const isGooglePositionSame =
    _doesPositionMatchWithGooglePosition(newPosition);
  if (isGooglePositionSame) _catchGoogle(playerNumber);

  _state.positions.players[playerIndex] = newPosition;
  _notifyObservers(EVENTS[`PLAYER${playerNumber}_MOVED`], {
    previousPosition,
    newPosition,
  });
}

// GETTERS / SELECTORS / QUERY

export async function getGooglePoints() {
  return _state.points.google;
}

/**
 *
 * @param {number} playerNumber - one-based index of player
 * @returns {Promise<number>} number of points
 */
export async function getPlayerPoints(playerNumber) {
  const playerIndex = _getPlayerIndexByNumber(playerNumber);
  return _state.points.players[playerIndex];
}

export async function getGameStatus() {
  return _state.gameStatus;
}

export async function getGridSettings() {
  return { ..._state.settings.grid }; // return a copy of the grid settings object for immutability and avoiding direct mutation
}

export async function getGooglePosition() {
  return { ..._state.positions.google };
}

/**
 * @param {number} playerNumber - one-based index of player
 * @returns {Promise<{x: number, y: number}>} position of the player
 */
export async function getPlayerPosition(playerNumber) {
  const playerIndex = _getPlayerIndexByNumber(playerNumber);
  return { ..._state.positions.players[playerIndex] };
}
