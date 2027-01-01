import { createContext, useContext } from 'react';

/** `{ select }` for the links to things in the 3D view. A layer over the page replaces `select` to close itself first. */
export const SkyLinksContext = createContext(null);

export default function useSkyLinks() {
    return useContext(SkyLinksContext);
}
