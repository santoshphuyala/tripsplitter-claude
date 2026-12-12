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

  // Queue all work in this transaction or in one of its request callbacks.
  // Individual requests can succeed even when the transaction subsequently aborts.
  function transaction(db, names, mode, queue) {
    return new Promise((resolve, reject) => {
      const tx = db.transaction(names, mode);
      let error;
      tx.oncomplete = () => resolve();
      tx.onabort = () => reject(error || tx.error || new Error('Storage transaction cancelled'));
      const abort = cause => { error = cause; tx.abort(); };
      try {
        queue(Object.fromEntries(names.map(name => [name, tx.objectStore(name)])), abort);
      } catch (cause) {
        abort(cause);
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
      return {...trip, _revision: trip._revision ?? 'legacy', expenses: trip.expenses || [], members: trip.members || [],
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

  // Check the version and write in the same transaction. A stale tab must not resurrect
  // a deleted/restored trip or overwrite a newer expense, rate, or settlement.
  async function saveTrip(db, trip) {
    const revision = data.genId();
    await transaction(db, ['trips', 'rates'], 'readwrite', (s, abort) => {
      const request = s.trips.get(trip.id);
      request.onsuccess = () => {
        const current = request.result;
        const expected = trip._revision;
        if (expected === undefined ? !!current : !current || (current._revision ?? 'legacy') !== expected) {
          abort(new Error('This trip changed in another tab. Reload before saving; your changes were not saved.'));
          return;
        }
        try { putTrip(s, {...trip, _revision: revision}); } catch (error) { abort(error); }
      };
    });
    return revision;
  }

  function setPreference(db, key, value) {
    return transaction(db, ['appstate'], 'readwrite', s => s.appstate.put({key, value}));
  }

  function deleteTrip(db, id, revision) {
    return transaction(db, stores, 'readwrite', (s, abort) => {
      const request = s.trips.get(id);
      request.onsuccess = () => {
        if (!request.result || (request.result._revision ?? 'legacy') !== revision) {
          abort(new Error('This trip changed in another tab. Reload before deleting.'));
          return;
        }
        s.trips.delete(id); s.rates.delete(id);
        const activeRequest = s.appstate.get('activeTrip');
        activeRequest.onsuccess = () => { if (activeRequest.result?.value === id) s.appstate.put({key:'activeTrip', value:null}); };
      };
    });
  }

  async function restore(db, input, approve, expectedTrips) {
    const replacement = data.readBackup(input);
    if (!await approve(replacement)) return null;
    replacement.trips = replacement.trips.map(trip => ({...trip, _revision: data.genId()}));
    await transaction(db, stores, 'readwrite', (s, abort) => {
      const request = s.trips.getAll();
      request.onsuccess = () => {
        if (expectedTrips) {
          const expected = new Map(expectedTrips.map(t => [t.id, t._revision]));
          const current = request.result;
          if (current.length !== expected.size || current.some(t => !expected.has(t.id) || expected.get(t.id) !== (t._revision ?? 'legacy'))) {
            abort(new Error('Trips changed in another tab. Reload and review before restoring.'));
            return;
          }
        }
        try {
          s.trips.clear(); s.rates.clear();
          replacement.trips.forEach(trip => putTrip(s, trip));
          s.appstate.put({key: 'activeTrip', value: replacement.activeTrip});
        } catch (error) { abort(error); }
      };
    });
    return replacement;
  }

  return {open, load, saveTrip, setPreference, deleteTrip, restore};
})();
if (typeof module !== 'undefined') module.exports = TripStore;
