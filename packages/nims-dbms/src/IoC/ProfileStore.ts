import * as R from "ramda";

import { action, makeObservable, observable, toJS } from "mobx";
import { Profiles, ProfileStructure, ProfileStructureItem } from "../domain";
import { PlayerAccessTypes, ProfileFieldTypesNames, ProfileTypes } from "../nimsConstants";
import { Constants } from "..";
import { CU, Errors } from "nims-dbms-core";
import { ProfileStructureStore } from "./ProfileStructureStore";

export class ProfilesStore {
  profiles!: Profiles;
  profileStructureStore!: ProfileStructureStore;

  constructor(
  ) {
    makeObservable(this, {
      profiles: observable,
      createProfile: action,
      renameProfile: action,
      removeProfile: action,
      updateProfileField: action,
      // listeners
      createProfileItem: action,
      removeProfileItem: action,
      changeProfileItemType: action,
      renameProfileItem: action,
      replaceEnumValue: action,
      replaceMultiEnumValue: action,
      renameEnumValue: action,
      renameMultiEnumValue: action,
      set: action,
    });
  }

  set(profiles: Profiles, profileStructureStore: ProfileStructureStore) {
    this.profiles = profiles;
    this.profileStructureStore = profileStructureStore;
  }

  get(): Profiles {
    return toJS(this.profiles);
  }

  getProfileNamesArray() {
    return Object.keys(this.profiles).sort(CU.charOrdA)
  }

  getProfile(name: string) {
    return this.profiles[name];
  }

  createProfile(characterName: string) {
    const newCharacter = {
      name: characterName,
    };
    const profileStructure = this.profileStructureStore.get();
    // getProfileStructure(this.database, type).forEach((profileSettings) => {
    profileStructure.forEach((profileSettings) => {
      if (profileSettings.type === "enum") {
        newCharacter[profileSettings.name] = profileSettings.value.split(",")[0];
      } else if (profileSettings.type === "multiEnum") {
        newCharacter[profileSettings.name] = "";
      } else {
        newCharacter[profileSettings.name] = profileSettings.value;
      }
    });
    this.profiles[characterName] = newCharacter;
  }

  renameProfile(fromName: string, toName: string) {
    const data = this.profiles[fromName];
    data.name = toName;
    this.profiles[toName] = data;
    delete this.profiles[fromName];
  }

  removeProfile(characterName: string) {
    delete this.profiles[characterName];
  }

  updateProfileField(characterName: string, fieldName: string, itemType: ProfileFieldTypesNames, value: any) {
    // const itemDesc = this.profileStructureStore.get().find(((el) => el.name === fieldName))!;
    // PC.precondition(typeSpecificPreconditions(itemType, itemDesc, value), reject, () => {
    const profileInfo = this.profiles[characterName];
    switch (itemType) {
      case "text":
      case "string":
      case "enum":
      case "multiEnum":
      case "checkbox":
        profileInfo[fieldName] = value;
        break;
      case "number":
        profileInfo[fieldName] = Number(value);
        break;
      default:
        new Errors.InternalError("errors-unexpected-switch-argument", [itemType]);
    }
  }

  createProfileItem(name: string, itemType: ProfileFieldTypesNames, value) {
    // const profileSet = getProfiles(this.database, type);
    Object.keys(this.profiles).forEach((characterName) => {
      this.updateProfileField(characterName, name, itemType, value);
    });
  }

  removeProfileItem(profileItemName: string) {
    // const profileSet = getProfiles(this.database, type);
    Object.keys(this.profiles).forEach((characterName) => {
      delete this.profiles[characterName][profileItemName];
    });
  }

  changeProfileItemType(profileItemName: string, newType: ProfileFieldTypesNames) {
    // const profileSet = getProfiles(this.database, type);
    Object.keys(this.profiles).forEach((characterName) => {
      this.profiles[characterName][profileItemName] = Constants.profileFieldTypes[newType].value;
    });
  }

  renameProfileItem(newName: string, oldName: string) {
    Object.keys(this.profiles).forEach((characterName) => {
      const tmp = this.profiles[characterName][oldName];
      delete this.profiles[characterName][oldName];
      this.profiles[characterName][newName] = tmp;
    });
  }
  replaceEnumValue(profileItemName: string, defaultValue: any, newOptionsMap: Record<string, boolean>) {
    Object.keys(this.profiles).forEach((characterName) => {
      const enumValue = this.profiles[characterName][profileItemName];
      // @ts-ignore
      if (!newOptionsMap[enumValue]) {
        this.profiles[characterName][profileItemName] = defaultValue;
      }
    });
  }
  replaceMultiEnumValue(profileItemName: string, defaultValue: any, newOptionsMap: Record<string, boolean>) {
    Object.keys(this.profiles).forEach((characterName) => {
      let value = this.profiles[characterName][profileItemName];
      if (typeof value === "string" && value !== "") {
        const value2 = R.intersection(value.split(","), R.keys(newOptionsMap));
        this.profiles[characterName][profileItemName] = value2.join(",");
      }
    });
  }
  renameEnumValue(profileItemName: string, fromValue: string, toValue: string) {
    Object.keys(this.profiles).forEach((characterName) => {
      const enumValue = this.profiles[characterName][profileItemName];
      if (enumValue === fromValue) {
        this.profiles[characterName][profileItemName] = toValue;
      }
    });
  }
  renameMultiEnumValue(profileItemName: string, fromValue: string, toValue: string) {
    Object.keys(this.profiles).forEach((characterName) => {
      const value = this.profiles[characterName][profileItemName];
      if (typeof value === "string" && value !== "") {
        const list = value.split(",");
        if (R.includes(fromValue, list)) {
          list[R.indexOf(fromValue, list)] = toValue;
          this.profiles[characterName][profileItemName] = list.join(",");
        }
      }
    });
  }
}
