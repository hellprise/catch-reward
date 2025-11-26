import { GAME_STATUSES } from "../../core/constants.js";
import { getGameStatus, subscribe } from "../../core/state-manager.js";
import { GridComponent } from "./grid/grid.component.js";
import { LoseComponent } from "./lose.component.js";
import { ResultPanelComponent } from "./result-panel.component.js";
import { SettingsComponent } from "./settings.component.js";
import { StartComponent } from "./start.component.js";
import { WinComponent } from "./win.component.js";
import { AudioComponent } from "./audio.component.js";

export function AppComponent() {
  const localState = { prevGameStatus: null, cleanupFunctions: [] };

  const element = document.createElement("div");
  element.classList.add("container");

  const audioComponent = AudioComponent();

  subscribe(() => {
    render(element, localState);
  });

  render(element, localState);

  return { element };
}

/**
 * @param {HTMLDivElement} element
 * @param {{ prevGameStatus: string }} localState
 */
async function render(element, localState) {
  const gameStatus = await getGameStatus();

  if (localState.prevGameStatus === gameStatus) return;
  localState.prevGameStatus = gameStatus;

  localState.cleanupFunctions.forEach((cf) => cf());
  localState.cleanupFunctions = [];

  element.innerHTML = "";

  switch (gameStatus) {
    case GAME_STATUSES.SETTINGS: {
      const settingsComponent = SettingsComponent();
      const startComponent = StartComponent();

      element.append(settingsComponent.element, startComponent.element);
      break;
    }
    case GAME_STATUSES.IN_PROGRESS: {
      const settingsComponent = SettingsComponent();
      const resultPanelComponent = ResultPanelComponent();
      localState.cleanupFunctions.push(resultPanelComponent.cleanup);
      const gridComponent = GridComponent();
      localState.cleanupFunctions.push(gridComponent.cleanup);

      element.append(
        settingsComponent.element,
        resultPanelComponent.element,
        gridComponent.element
      );
      break;
    }
    case GAME_STATUSES.WIN: {
      const winComponent = WinComponent();

      element.append(winComponent.element);
      break;
    }
    case GAME_STATUSES.LOSE: {
      const loseComponent = LoseComponent();

      element.append(loseComponent.element);
      break;
    }
    default: {
      throw new Error("Not implemented");
    }
  }
}
