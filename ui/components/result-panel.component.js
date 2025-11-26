import {
  getGooglePoints,
  getPlayerPoints,
  subscribe,
  unsubscribe,
} from "../../core/state-manager.js";
import { EVENTS } from "../../core/constants.js";

/**
 * @returns {{ element: HTMLDivElement, cleanup: () => void }}
 */
export function ResultPanelComponent() {
  const element = document.createElement("div");

  element.classList.add("result-panel");

  const observer = (e) => {
    if (e.name === EVENTS.SCORES_CHANGED) render(element);
  };
  subscribe(observer);

  render(element);

  return { element, cleanup: () => unsubscribe(observer) };
}

/**
 * @param {HTMLDivElement} element
 */
async function render(element) {
  const [googlePoints, player1Points, player2Points] = await Promise.all([
    getGooglePoints(),
    getPlayerPoints(1),
    getPlayerPoints(2),
  ]);

  // INFO: with textContent we don't need to use innerHTML for cleaning the element, coz it will be cleaned automatically
  element.textContent = `Player1: ${player1Points}, Player2: ${player2Points}, Google: ${googlePoints}`;
}
