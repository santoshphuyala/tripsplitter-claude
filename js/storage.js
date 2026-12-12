// Keep the existing database name, version, keys and three stores. No migration is required.
const TripStore = (() => {
  'use strict';
  const ledger = typeof module === 'undefined' ? Ledger : require('./ledger.js');
  const data = typeof module === 'undefined' ? TripData : require('./data.js');
  const stores = ['trips', 'rates', 'appstate'];

  function open(factory = indexedDB) {
    return new Promise((resolve, reject) => {
      const request = factory.open('TripSplitDB', 3);
      request.onupgradeneeded = () => {
        const db = request.result;
        for (const [name, keyPath] of Object.entries({trips: 'id', rates: 'tripId', appstate: 'key'})) {
          if (!db.objectStoreNames.contains(name)) db.createObjectStore(name, {keyPath});
        }
      };
      request.onsuccess = () => {
        const db = request.result;
        db.onversionchange = () => db.close();
        resolve(db);
      };
      request.onerror = () => reject(request.error);
      request.onblocked = () => reject(new Error('Close other TripSplit tabs and reload.'));
    });
  }

  // Queue work synchronously so the transaction cannot auto-commit between requests.
  // Individual requests can succeed even when the transaction subsequently aborts.
  function transaction(db, names, mode, queue) {
    return new Promise((resolve, reject) => {
      const tx = db.transaction(names, mode);
      let error;
      tx.oncomplete = () => resolve();
      tx.onabort = () => reject(error || tx.error || new Error('Storage transaction cancelled'));
      try {
        queue(Object.fromEntries(names.map(name => [name, tx.objectStore(name)])));
      } catch (cause) {
        error = cause;
        tx.abort();
      }
    });
  }

  async function load(db) {
    let trips, rates, active, dark, calendar;
    await transaction(db, stores, 'readonly', s => {
      trips = s.trips.getAll();
      rates = s.rates.getAll();
      active = s.appstate.get('activeTrip');
      dark = s.appstate.get('darkMode');
      calendar = s.appstate.get('calendarMode');
    });
    const byTrip = new Map(rates.result.map(row => [row.tripId, row]));
    const loaded = trips.result.map(trip => {
      const saved = byTrip.get(trip.id);
      return {...trip, expenses: trip.expenses || [], members: trip.members || [],
        rates: saved?.rates ?? trip.rates ?? ledger.buildDefaultRates(trip.baseCurrency),
        ratesSource: saved?.source ?? trip.ratesSource ?? ledger.RATE_SOURCE,
        ratesCustom: saved?.custom ?? trip.ratesCustom ?? false,
        enabledCurrencies: saved?.enabledCurrencies ?? trip.enabledCurrencies ?? null,
        customCurrencyMeta: saved?.customCurrencyMeta ?? trip.customCurrencyMeta ?? {}};
    });
    const activeTrip = loaded.some(t => t.id === active.result?.value) ? active.result.value : null;
    return {trips: loaded, activeTrip, darkMode: !!dark.result?.value, calendarMode: calendar.result?.value === 'BS' ? 'BS' : 'AD'};
  }

  function putTrip(s, trip) {
    const {rates, ratesSource, ratesCustom, enabledCurrencies, customCurrencyMeta, ...row} = trip;
    s.trips.put(row);
    s.rates.put({tripId: row.id, rates, source: ratesSource, custom: ratesCustom, enabledCurrencies, customCurrencyMeta});
  }

  function saveTrip(db, trip) {
    return transaction(db, ['trips', 'rates'], 'readwrite', s => putTrip(s, trip));
  }

  function setPreference(db, key, value) {
    return transaction(db, ['appstate'], 'readwrite', s => s.appstate.put({key, value}));
  }

  function deleteTrip(db, id, activeTrip) {
    return transaction(db, stores, 'readwrite', s => {
      s.trips.delete(id);
      s.rates.delete(id);
      if (activeTrip === id) s.appstate.put({key: 'activeTrip', value: null});
    });
  }

  async function restore(db, input, approve) {
    const replacement = data.readBackup(input);
    if (!await approve(replacement)) return null;
    await transaction(db, stores, 'readwrite', s => {
      s.trips.clear();
      s.rates.clear();
      replacement.trips.forEach(trip => putTrip(s, trip));
      s.appstate.put({key: 'activeTrip', value: replacement.activeTrip});
    });
    return replacement;
  }

  return {open, load, saveTrip, setPreference, deleteTrip, restore};
})();
if (typeof module !== 'undefined') module.exports = TripStore;
