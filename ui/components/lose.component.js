import { playAgain } from "../../core/state-manager.js";

export function LoseComponent() {
  const element = document.createElement("div");
  element.classList.add("panel");

  render(element);

  return { element };
}

/**
 * @param {HTMLDivElement} element
 */
async function render(element) {
  const titleElement = document.createElement("h1");
  titleElement.innerText = "GAME OVER 💀";

  element.appendChild(titleElement);

  const button = document.createElement("button");
  button.classList.add("btn");
  button.innerText = "PLAY AGAIN";
  button.addEventListener("click", () => {
    playAgain();
  });
  element.appendChild(button);
}
