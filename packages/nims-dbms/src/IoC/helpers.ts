import { iocContainer } from "./container";
import { GameMetaStore } from "./GameMetaStore";
import { ProfileBindingStore } from "./ProfileBindingStore";
import { ProfilesStore } from "./ProfileStore";
import { ProfileStructureStore } from "./ProfileStructureStore";
import { RelationsStore } from "./RelationsStore";
import { IOC_IDS } from "./Symbols";

export function getGameMetaStore(): GameMetaStore {
  return iocContainer.get<GameMetaStore>(IOC_IDS.GameMetaStore);
}
export function getCharacterProfileStructureStore(): ProfileStructureStore {
  return iocContainer.get<ProfileStructureStore>(IOC_IDS.CharacterProfileStructureStore);
}
export function getPlayerProfileStructureStore(): ProfileStructureStore {
  return iocContainer.get<ProfileStructureStore>(IOC_IDS.PlayerProfileStructureStore);
}
export function getCharacterProfilesStore(): ProfilesStore {
  return iocContainer.get<ProfilesStore>(IOC_IDS.CharacterProfilesStore);
}
export function getPlayerProfilesStore(): ProfilesStore {
  return iocContainer.get<ProfilesStore>(IOC_IDS.PlayerProfilesStore);
}
export function getProfileBindingStore(): ProfileBindingStore {
  return iocContainer.get<ProfileBindingStore>(IOC_IDS.ProfileBindingStore);
}
export function getRelationsStore(): RelationsStore {
  return iocContainer.get<RelationsStore>(IOC_IDS.RelationsStore);
}

