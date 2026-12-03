import * as R from "ramda";

import { action, computed, makeObservable, observable, toJS } from "mobx";
import { ProfileStructure, ProfileStructureItem, Relation } from "../domain";
import { PlayerAccessTypes, ProfileFieldTypesNames, ProfileTypes, RelationEssences } from "../nimsConstants";
import { Constants } from "..";

function getRelationKey(starter: string, ender: string): string {
  return JSON.stringify([starter, ender]);
}

function getRelationKeys(starter: string, ender: string): [string, string] {
  return [getRelationKey(starter, ender), getRelationKey(ender, starter)];
}

function getRelationKeyByRel(rel: Relation): string {
  return getRelationKey(rel.starter, rel.ender);
}

function getRelationKeysByRel(rel: Relation): [string, string] {
  return getRelationKeys(rel.starter, rel.ender);
}

export class RelationsStore {
  relations!: Relation[];

  constructor(
  ) {
    makeObservable(this, {
      relations: observable,
      relationIndex: computed,
      createCharacterRelation: action,
      removeCharacterRelation: action,
      setCharacterRelationText: action,
      setRelationReadyStatus: action,
      setRelationEssenceStatus: action,
      setOriginRelationText: action,
      // listeners
      onRenameCharacter: action,
      onRemoveCharacter: action,
      set: action,
    });
  }

  set(relations: Relation[]) {
    this.relations = relations;
  }

  get(): Relation[] {
    return toJS(this.relations);
  }

  get relationIndex(): Record<string, Relation> {
    return this.relations.reduce((acc: Record<string, Relation>, rel) => {
      const [key1, key2] = getRelationKeysByRel(rel);
      acc[key1] = rel;
      acc[key2] = rel;
      return acc;
    }, {})
  }

  getRelationsWithCharacter(characterName: string) {
    return this.relations.filter(rel => rel[characterName] !== undefined);
  }

  getCharacterRelation(fromCharacter: string, toCharacter: string) {
    const key = getRelationKey(fromCharacter, toCharacter);
    return this.relationIndex[key];
  }

  createCharacterRelation(fromCharacter: string, toCharacter: string) {
    this.relations.push({
      origin: "",
      starterTextReady: false,
      enderTextReady: false,
      essence: [],
      [fromCharacter]: "",
      [toCharacter]: "",
      starter: fromCharacter,
      ender: toCharacter,
    });
  }

  removeCharacterRelation(fromCharacter: string, toCharacter: string) {
    const keys = getRelationKeys(fromCharacter, toCharacter);
    this.relations = this.relations.filter(rel => !keys.includes(getRelationKeyByRel(rel)));
  }

  setCharacterRelationText(fromCharacter: string, toCharacter: string, character: string, text: string) {
    const rel = this.getCharacterRelation(fromCharacter, toCharacter);
    text = text.trim();
    rel![character] = text;
  }

  setRelationReadyStatus(fromCharacter: string, toCharacter: string, character: string, ready: boolean) {
    const rel = this.getCharacterRelation(fromCharacter, toCharacter);
    if (rel.starter === character) {
      rel.starterTextReady = ready;
    } else {
      rel.enderTextReady = ready;
    }
  }

  setRelationEssenceStatus(fromCharacter: string, toCharacter: string, essence: RelationEssences, flag: boolean) {
    const rel = this.getCharacterRelation(fromCharacter, toCharacter);
    if (flag === true) {
      rel.essence = R.uniq(R.append(essence, rel.essence));
    } else {
      rel.essence.splice(R.indexOf(essence, rel.essence), 1);
    }
  }

  setOriginRelationText(fromCharacter: string, toCharacter: string, text: string) {
    const rel = this.getCharacterRelation(fromCharacter, toCharacter);
    text = text.trim();
    rel.origin = text;
  }

  onRenameCharacter(fromName: string, toName: string) {
    for (const rel of this.relations) {
      if (!rel[fromName]) {
        continue;
      }
      rel[toName] = rel[fromName];
      delete rel[fromName];
      if (rel.starter === fromName) {
        rel.starter = toName;
      }
      if (rel.ender === fromName) {
        rel.ender = toName;
      }
    }
  }

  onRemoveCharacter(characterName: string) {
    this.relations = this.relations.filter(rel => !!rel[characterName]);
  }
}
