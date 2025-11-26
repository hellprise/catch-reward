/**
 * @returns {{element: HTMLImageElement}} the reward component
 */
export function RewardComponent() {
  const element = document.createElement("img");
  render(element);
  return { element };
}

/**
 * @param {HTMLImageElement} element - the element to render the reward into
 */
async function render(element) {
  element.src = "assets/images/circle-star.svg";
  // element.src = "assets/images/square-star.svg";
  element.width = 56;
  element.height = 56;
  element.style.filter = "drop-shadow(0 0 10px rgba(255, 255, 255, 0.5))";
  element.style.margin = "auto";
}
