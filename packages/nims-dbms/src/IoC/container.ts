import { Container } from "inversify";


import { IOC_IDS } from "./Symbols";
import { GameMetaStore } from "./GameMetaStore";
import { ProfileStructureStore } from "./ProfileStructureStore";
import { ProfilesStore } from "./ProfileStore";
import { ProfileBindingStore } from "./ProfileBindingStore";
import { RelationsStore } from "./RelationsStore";

export const iocContainer = new Container();

export function initIoCContainer() {
  iocContainer.bind(IOC_IDS.GameMetaStore).to(GameMetaStore).inSingletonScope();
  iocContainer.bind(IOC_IDS.CharacterProfileStructureStore).to(ProfileStructureStore).inSingletonScope();
  iocContainer.bind(IOC_IDS.PlayerProfileStructureStore).to(ProfileStructureStore).inSingletonScope();
  iocContainer.bind(IOC_IDS.CharacterProfilesStore).to(ProfilesStore).inSingletonScope();
  iocContainer.bind(IOC_IDS.PlayerProfilesStore).to(ProfilesStore).inSingletonScope();
  iocContainer.bind(IOC_IDS.ProfileBindingStore).to(ProfileBindingStore).inSingletonScope();
  iocContainer.bind(IOC_IDS.RelationsStore).to(RelationsStore).inSingletonScope();
}
