import { Container } from "inversify";


import { IOC_IDS } from "./Symbols";
import { GameMetaStore } from "./GameMetaStore";
import { ProfileStructureStore } from "./ProfileStructureStore";

export const iocContainer = new Container();

export function initIoCContainer() {
  iocContainer.bind(IOC_IDS.GameMetaStore).to(GameMetaStore).inSingletonScope();
  iocContainer.bind(IOC_IDS.CharacterProfileStructureStore).to(ProfileStructureStore).inSingletonScope();
  iocContainer.bind(IOC_IDS.PlayerProfileStructureStore).to(ProfileStructureStore).inSingletonScope();
}
