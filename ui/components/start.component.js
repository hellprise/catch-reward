import { startGame } from "../../core/state-manager.js";

export function StartComponent() {
  const element = document.createElement("div");
  element.classList.add("panel");

  render(element);

  return { element };
}

/**
 * @param {HTMLDivElement} element
 */
async function render(element) {
  const button = document.createElement("button");
  button.classList.add("btn");
  button.innerText = "START GAME";
  button.addEventListener("click", () => {
    startGame();
  });
  element.appendChild(button);
}
