/**
 * @param {number} playerNumber - one-based index of player
 * @returns {HTMLElement} the player component
 */
export function PlayerComponent(playerNumber) {
  const element = document.createElement("img");
  render(element, playerNumber);
  return { element };
}

/**
 * @param {HTMLImageElement} element - the element to render the player into
 * @param {number} playerNumber - one-based index of player
 */
async function render(element, playerNumber) {
  element.src = `assets/images/player-${playerNumber}-normal.png`;
  element.alt = `Player ${playerNumber}`;
  element.width = 64;
  element.height = 64;
}
