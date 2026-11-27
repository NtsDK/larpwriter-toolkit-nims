import * as R from "ramda";

import { action, makeObservable, observable, toJS } from "mobx";
import { ProfileStructure, ProfileStructureItem } from "../domain";
import { PlayerAccessTypes, ProfileFieldTypesNames, ProfileTypes } from "../nimsConstants";
import { Constants } from "..";

export class ProfileStructureStore {
  structure!: ProfileStructure;


  constructor(
  ) {
    makeObservable(this, {
      structure: observable,
      createProfileItem: action,
      moveProfileItem: action,
      removeProfileItem: action,
      changeProfileItemType: action,
      changeProfileItemPlayerAccess: action,
      renameProfileItem: action,
      doExportProfileItemChange: action,
      showInRoleGridProfileItemChange: action,
      updateDefaultValue: action,
      renameEnumValue: action,
      set: action,
    });
  }

  set(structure: ProfileStructure) {
    this.structure = structure;
  }

  get(): ProfileStructure {
    return toJS(this.structure);
  }

  createProfileItem({ name, itemType, selectedIndex }:
    { name: string, itemType: ProfileFieldTypesNames, selectedIndex: number }) {
    const { value } = Constants.profileFieldTypes[itemType];
    // @ts-expect-error - в Constants.profileFieldTypes value предопределен и соответствует типу
    const profileItem: ProfileStructureItem = {
      name,
      type: itemType,
      value,
      doExport: true,
      playerAccess: "hidden",
      showInRoleGrid: false,
    };

    this.structure.splice(selectedIndex, 0, profileItem);
  }

  moveProfileItem({ index, newIndex }: { index: number, newIndex: number }) {
    const tmp = this.structure[index];
    this.structure.splice(index, 1);
    this.structure.splice(newIndex, 0, tmp);
  }

  removeProfileItem({ index }: { index: number }) {
    this.structure.splice(index, 1)
  }

  changeProfileItemType({ profileItemName, newType }:
    { newType: ProfileFieldTypesNames, profileItemName: string }) {
    const profileItem = this.structure.filter((elem) => elem.name === profileItemName)[0];
    profileItem.type = newType;
    profileItem.value = Constants.profileFieldTypes[newType].value;
  }

  changeProfileItemPlayerAccess(
    { profileItemName, playerAccessType }: { playerAccessType: PlayerAccessTypes, profileItemName: string }
  ) {
    const profileItem = this.structure.find(el => el.name === profileItemName)!;
    profileItem.playerAccess = playerAccessType;
  }

  renameProfileItem({ newName, oldName }:
    { newName: string, oldName: string }) {
    this.structure.find((elem) => elem.name === oldName)!.name = newName;
  }

  doExportProfileItemChange(
    { profileItemName, checked }:
      { checked: boolean, profileItemName: string }
  ) {
    const profileItem = this.structure.find(el => el.name === profileItemName)!;
    profileItem.doExport = checked;
  }

  showInRoleGridProfileItemChange(
    { profileItemName, checked }:
      { checked: boolean, profileItemName: string }
  ) {
    const profileItem = this.structure.find(el => el.name === profileItemName)!;
    profileItem.showInRoleGrid = checked;
  }

  updateDefaultValue({ profileItemName, value }:
    { value: boolean | string | number, profileItemName: string }) {
    const profileItem = this.structure.find(el => el.name === profileItemName)!;

    let newOptions, newOptionsMap, missedValues;

    switch (profileItem.type) {
      case "text":
      case "string":
      case "checkbox":
        // @ts-ignore
        profileItem.value = value;
        break;
      case "number":
        profileItem.value = Number(value);
        break;
      case "enum":
      case "multiEnum":
        // @ts-ignore
        newOptions = R.uniq(value.split(",").map(R.trim));
        // @ts-ign ore
        missedValues = profileItem.value.trim() === "" ? [] : R.difference(profileItem.value.split(","), newOptions);
        newOptionsMap = R.zipObj(newOptions, R.repeat(true, newOptions.length));

        // TODO обновить другие объекты, которые зависят от enum
        // if (missedValues.length !== 0) {
        //   this.ee.emit(profileItem.type === "enum" ? "replaceEnumValue" : "replaceMultiEnumValue", [
        //     {
        //       type,
        //       profileItemName,
        //       defaultValue: newOptions[0],
        //       newOptionsMap,
        //     },
        //   ]);
        // }

        profileItem.value = newOptions.join(",");
        break;
      // default:
      // @ts-ign ore
      // reject(new Errors.InternalError("errors-unexpected-switch-argument", [info.type]));
    }
  }

  renameEnumValue(
    { profileItemName, fromValue, toValue }:
      { fromValue: string, toValue: string, profileItemName: string }
  ) {
    const profileItem = this.structure.find(el => el.name === profileItemName)!;
    // @ts-ignore
    const list = profileItem.value.trim() === "" ? [] : profileItem.value.split(",");
    list[R.indexOf(fromValue, list)] = toValue;
    profileItem.value = list.join(",");
    // TODO обновить другие объекты, которые зависят от enum
    // this.ee.emit(profileItem.type === "enum" ? "renameEnumValue" : "renameMultiEnumValue", arguments);
  }
}


