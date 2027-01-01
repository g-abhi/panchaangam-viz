import { createContext, useContext } from 'react';

/** `{ select, define }` for links to the 3D view and to the glossary. A layer over the page replaces both to close itself first. */
export const SkyLinksContext = createContext(null);

export default function useSkyLinks() {
    return useContext(SkyLinksContext);
}
