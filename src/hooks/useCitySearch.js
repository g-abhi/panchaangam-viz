import { useEffect, useState } from 'react';
import tzlookup from 'tz-lookup';

const MAX_RESULTS = 10;
const MIN_QUERY_LENGTH = 3;

// The city database is about 8.6 MB, so it is only downloaded on the first search.
let geoModulePromise = null;
const loadGeoModule = () => {
    geoModulePromise ??= import('country-state-city').catch((error) => {
        geoModulePromise = null;
        throw error;
    });
    return geoModulePromise;
};

/** Exact matches first, then names starting with the query, then names containing it. */
const rankCities = (cities, query) => {
    const buckets = [[], [], []];
    for (const city of cities) {
        const name = city.name.toLowerCase();
        const at = name.indexOf(query);
        if (at === -1) continue;
        buckets[name === query ? 0 : at === 0 ? 1 : 2].push(city);
    }
    return buckets.flat().slice(0, MAX_RESULTS);
};

/** @returns {{ results: object[], status: 'idle'|'loading'|'done'|'error' }} */
export default function useCitySearch(rawQuery) {
    const query = rawQuery.trim().toLowerCase();
    const [state, setState] = useState({ results: [], status: 'idle' });

    useEffect(() => {
        if (query.length < MIN_QUERY_LENGTH) {
            setState({ results: [], status: 'idle' });
            return;
        }
        let cancelled = false;
        setState((prev) => ({ ...prev, status: 'loading' }));
        loadGeoModule()
            .then(({ City, State, Country }) => {
                if (cancelled) return;
                const results = rankCities(City.getAllCities(), query).map((city) => {
                    const lat = parseFloat(city.latitude);
                    const lon = parseFloat(city.longitude);
                    const stateName = State.getStateByCodeAndCountry(city.stateCode, city.countryCode)?.name ?? city.stateCode;
                    const countryName = Country.getCountryByCode(city.countryCode)?.name ?? city.countryCode;
                    return {
                        name: [city.name, stateName, countryName].filter(Boolean).join(', '),
                        cityName: city.name,
                        stateName,
                        countryName,
                        countryCode: city.countryCode,
                        lat,
                        lon,
                        alt: 0,
                        timezone: tzlookup(lat, lon),
                    };
                });
                setState({ results, status: 'done' });
            })
            .catch((error) => {
                console.error('City search failed:', error);
                if (!cancelled) setState({ results: [], status: 'error' });
            });
        return () => { cancelled = true; };
    }, [query]);

    return state;
}
