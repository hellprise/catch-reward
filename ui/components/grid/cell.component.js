import { EVENTS } from "../../../core/constants.js";
import {
  getGooglePosition,
  getPlayerPosition,
  subscribe,
  unsubscribe,
} from "../../../core/state-manager.js";
import { RewardComponent } from "../common/reward.components.js";
import { PlayerComponent } from "../common/player.component.js";

/**
 * @param {number} x - the x coordinate of the cell
 * @param {number} y - the y coordinate of the cell
 */
export function CellComponent(x, y) {
  const element = document.createElement("td");
  const localState = { renderVersion: 0 };

  const observer = (e) => {
    if (
      [EVENTS.GOOGLE_JUMPED, EVENTS.PLAYER1_MOVED, EVENTS.PLAYER2_MOVED].every(
        (name) => name !== e.name
      )
    )
      return;

    if (
      e.payload.previousPosition.x === x &&
      e.payload.previousPosition.y === y
    ) {
      render(element, x, y, localState);
    }
    if (e.payload.newPosition.x === x && e.payload.newPosition.y === y) {
      render(element, x, y, localState);
    }
  };
  subscribe(observer);

  render(element, x, y, localState);

  return { element, cleanup: () => unsubscribe(observer) };
}

/**
 * @param {HTMLElement} element - the element to render the cell into
 * @param {number} x - the x coordinate of the cell
 * @param {number} y - the y coordinate of the cell
 * @param {{ renderVersion: number }} localState - the local state of the cell
 */
async function render(element, x, y, localState) {
  localState.renderVersion++;
  const currentRenderVersion = localState.renderVersion;

  element.innerHTML = "";

  const googlePosition = await getGooglePosition();
  const player1Positions = await getPlayerPosition(1);
  const player2Positions = await getPlayerPosition(2);

  if (currentRenderVersion < localState.renderVersion) return;

  if (googlePosition.x === x && googlePosition.y === y)
    element.append(RewardComponent().element);

  if (player1Positions.x === x && player1Positions.y === y)
    element.append(PlayerComponent(1).element);

  if (player2Positions.x === x && player2Positions.y === y)
    element.append(PlayerComponent(2).element);
}
