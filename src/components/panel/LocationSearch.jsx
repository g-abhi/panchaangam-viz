import { useState } from 'react';
import { LocateFixed, X } from 'lucide-react';
import tzlookup from 'tz-lookup';
import { Input } from '@/components/ui/input';
import useCitySearch from '@/hooks/useCitySearch';

export default function LocationSearch({ ui, onSelect }) {
    const [query, setQuery] = useState('');
    const [isLocating, setIsLocating] = useState(false);
    const [locationError, setLocationError] = useState('');
    const { results, status } = useCitySearch(query);

    const useMyLocation = () => {
        setLocationError('');
        if (!navigator.geolocation) {
            setLocationError(ui.locationUnsupported);
            return;
        }
        setIsLocating(true);
        navigator.geolocation.getCurrentPosition(
            ({ coords }) => {
                setIsLocating(false);
                onSelect({
                    isCurrentLocation: true,
                    lat: coords.latitude,
                    lon: coords.longitude,
                    alt: coords.altitude || 0,
                    timezone: tzlookup(coords.latitude, coords.longitude),
                });
            },
            () => {
                setIsLocating(false);
                setLocationError(ui.locationFailed);
            }
        );
    };

    const message = locationError
        || (status === 'loading' && ui.loadingCities)
        || (status === 'error' && ui.cityError)
        || (status === 'done' && results.length === 0 && ui.noCities);

    return (
        <div className="space-y-2.5 rounded border bg-card p-3">
            <div className="relative">
                <Input
                    autoFocus
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder={`${ui.searchCity}…`}
                    aria-label={ui.searchCity}
                    className="pr-9"
                />
                {query && (
                    <button type="button" onClick={() => setQuery('')} aria-label={ui.clear} className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 text-muted-foreground hover:text-foreground">
                        <X className="h-4 w-4" />
                    </button>
                )}
            </div>
            <button
                type="button"
                onClick={useMyLocation}
                disabled={isLocating}
                className="flex items-center gap-2 text-[13px] font-medium text-primary hover:underline disabled:opacity-60"
            >
                <LocateFixed className="h-4 w-4" />
                {isLocating ? ui.locating : ui.useLocation}
            </button>
            {message && <p role="status" className="text-[13px] text-muted-foreground">{message}</p>}
            {results.length > 0 && (
                <ul className="panel-scroll -mx-1 max-h-60 overflow-y-auto">
                    {results.map((city) => (
                        <li key={`${city.name}-${city.lat}-${city.lon}`}>
                            <button type="button" onClick={() => onSelect(city)} className="w-full rounded px-2 py-1.5 text-left transition-colors hover:bg-accent">
                                <div className="truncate text-sm font-semibold">{city.cityName}</div>
                                <div className="field-label truncate">{city.stateName}, {city.countryName}</div>
                            </button>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
}
