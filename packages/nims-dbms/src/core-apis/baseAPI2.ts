// const { EventEmitter } = require('events');

import { EventEmitter } from "events";
import * as R from "ramda";

import * as Migrator from "../db-utils/migrator";
import * as Constants from "../nimsConstants";
import { PC } from "nims-dbms-core";
import type { Database, GameMeta, ILocalDBMS } from "../domain";
import { getCharacterProfilesStore, getCharacterProfileStructureStore, getGameMetaStore, getPlayerProfilesStore, getPlayerProfileStructureStore, getProfileBindingStore, getRelationsStore } from "../IoC";
import { MetaInfoDates, MetaInfoStrings } from "../nimsConstants";

// ((callback2) => {
//     function baseAPI(LocalDBMS) {

// export function _init(this: ILocalDBMS, listeners) {
//     this.ee = new EventEmitter();
//     const that = this;
//     Object.keys(listeners).forEach((triggerName) => {
//         listeners[triggerName].forEach((listener) => {
//             that.ee.on(triggerName, listener.bind(that));
//         });
//     });
// };

// DBMS.get
export function getDatabase(this: ILocalDBMS) {
  // this.database.Meta.saveTime = new Date().toString();
  const metaStore = getGameMetaStore();
  metaStore.setSaveTime(new Date().toString());
  this.database.Meta = metaStore.get();
  const characterStructureStore = getCharacterProfileStructureStore();
  this.database.CharacterProfileStructure = characterStructureStore.get();
  const playerStructureStore = getPlayerProfileStructureStore();
  this.database.PlayerProfileStructure = playerStructureStore.get();
  const charactersStore = getCharacterProfilesStore();
  this.database.Characters = charactersStore.get();
  const playersStore = getPlayerProfilesStore();
  this.database.Players = playersStore.get();
  const profileBindingStore = getProfileBindingStore();
  this.database.ProfileBindings = profileBindingStore.get();
  const relationsStore = getRelationsStore();
  this.database.Relations = relationsStore.get();
  return Promise.resolve(R.clone(this.database));
}

// DBMS.set
export function setDatabase(this: ILocalDBMS, { database }: { database: Database }): Promise<void> {
  return new Promise((resolve, reject) => {
    try {
      this.database = Migrator.migrate(database);
      const metaStore = getGameMetaStore();
      metaStore.set(this.database.Meta);
      const characterStructureStore = getCharacterProfileStructureStore();
      characterStructureStore.set(this.database.CharacterProfileStructure);
      const playerStructureStore = getPlayerProfileStructureStore();
      playerStructureStore.set(this.database.PlayerProfileStructure);
      const charactersStore = getCharacterProfilesStore();
      charactersStore.set(this.database.Characters, characterStructureStore);
      const playersStore = getPlayerProfilesStore();
      playersStore.set(this.database.Players, playerStructureStore);
      const profileBindingStore = getProfileBindingStore();
      profileBindingStore.set(this.database.ProfileBindings);
      const relationsStore = getRelationsStore();
      relationsStore.set(this.database.Relations);
      this.ee.emit("setDatabase", [{ database, reject }]);
      resolve();
    } catch (err) {
      reject(err);
    }
  });
}
// DBMS.meta.get
export function getMetaInfo(this: ILocalDBMS) {
  const metaStore = getGameMetaStore();
  return Promise.resolve(R.clone(metaStore.get()));
  // return Promise.resolve(R.clone(this.database.Meta));
}
//  [
//      {
//          name: 'name',
//          check: [{
//              type: 'isString'
//          }, {
//              type: 'elementFromEnum',
//              arr: Constants.metaInfoStrings
//          }]
//      },
//      {
//          name: 'value',
//          check: [{
//              type: 'isString'
//          }]
//      },
//  ]
// overview
// DBMS.meta.property.set()
export function setMetaInfoString(this: ILocalDBMS, { name, value }:
  { name: MetaInfoStrings, value: string }): Promise<void> {
  return new Promise((resolve, reject) => {
    const chain = PC.chainCheck([
      PC.isString(name),
      PC.elementFromEnum(name, Constants.metaInfoStrings),
      PC.isString(value),
    ]);
    PC.precondition(chain, reject, () => {
      const metaStore = getGameMetaStore();
      if (name === "name") {
        metaStore.setName(value);
      } else {
        metaStore.setDescription(value);
      }
      // this.database.Meta[name] = value;
      resolve();
    });
  });
}
//  [
//      {
//          name: 'name',
//          check: [{
//              type: 'isString'
//          }, {
//              type: 'elementFromEnum',
//              arr: Constants.metaInfoDates
//          }]
//      },
//      {
//          name: 'value',
//          check: [{
//              type: 'isString'
//          }, {
//              type: 'isDate',
//          }]
//      },
//  ]
export function setMetaInfoDate(this: ILocalDBMS, { name, value }:
  { name: MetaInfoDates, value: string }): Promise<void> {
  return new Promise((resolve, reject) => {
    const chain = PC.chainCheck([
      PC.isString(name),
      PC.elementFromEnum(name, Constants.metaInfoDates),
      PC.isString(value),
    ]);
    PC.precondition(chain, reject, () => {
      // const metaStore = getGameMetaStore();
      // metaStore[name] = value;
      const metaStore = getGameMetaStore();
      if (name === "date") {
        metaStore.setDate(value);
      } else {
        metaStore.setPreGameDate(value);
      }
      // this.database.Meta[name] = value;
      resolve();
    });
  });
}
// }

//     callback2(baseAPI);
// })(api => (typeof exports === 'undefined' ? (this.baseAPI = api) : (module.exports = api)));
