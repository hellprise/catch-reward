export function SettingsComponent() {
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
  titleElement.innerText = "Settings will be here";
  element.append(titleElement);
}
