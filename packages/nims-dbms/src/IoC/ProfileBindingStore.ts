import * as R from "ramda";

import { action, computed, makeObservable, observable, toJS } from "mobx";
import { ProfileBindings, Profiles, ProfileStructure, ProfileStructureItem } from "../domain";
import { PlayerAccessTypes, ProfileFieldTypesNames, ProfileTypes } from "../nimsConstants";
import { Constants } from "..";
import { CU, Errors } from "nims-dbms-core";
import { ProfileStructureStore } from "./ProfileStructureStore";

export class ProfileBindingStore {
  bindings!: ProfileBindings;

  constructor(
  ) {
    makeObservable(this, {
      bindings: observable,
      invertedBindings: computed,
      createBinding: action,
      removeBinding: action,
      // listeners
      renameProfile: action,
      removeProfile: action,
      set: action,
    });
  }

  set(profileBindings: ProfileBindings) {
    this.bindings = profileBindings;
  }

  get(): ProfileBindings {
    return toJS(this.bindings);
  }

  get invertedBindings(): ProfileBindings {
    return R.invertObj(this.bindings);
  }

  getProfileBinding(type: ProfileTypes, name: string): [string, string] {
    let arr: [string, string];
    if (type === "character") {
      arr = [name, this.bindings[name] || ""];
    } else {
      // const bindings2 = R.invertObj((this.bindings));
      arr = [this.invertedBindings[name] || "", name];
    }
    return arr;
  }

  createBinding(characterName: string, playerName: string) {
    if (this.invertedBindings[playerName] !== undefined) {
      delete this.bindings[this.invertedBindings[playerName]];
    }
    this.bindings[characterName] = playerName;
  }

  removeBinding(characterName: string, playerName: string) {
    CU.assert(this.bindings[characterName] === playerName);
    delete this.bindings[characterName];
  }

  renameProfile(type: ProfileTypes, fromName: string, toName: string) {
    if (type === "character") {
      const playerName = this.bindings[fromName];
      if (playerName !== undefined) {
        this.bindings[toName] = playerName;
        delete this.bindings[fromName];
      }
    } else {
      const characterName = this.invertedBindings[fromName];
      if (characterName !== undefined) {
        this.bindings[characterName] = toName;
      }
    }
  }

  removeProfile(type: ProfileTypes, characterName: string) {
    if (type === "character") {
      delete this.bindings[characterName];
    } else if (type === "player") {
      const characterName2 = this.invertedBindings[characterName];
      if (characterName2 !== undefined) {
        delete this.bindings[characterName2];
      }
    }
  }
}
