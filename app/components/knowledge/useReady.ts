"use client";

import { useSyncExternalStore } from "react";

const neverChanges = () => () => {};

/** False in the server-rendered page and until React has taken over: a form that cannot be sent yet keeps its button disabled. */
export const useReady = () => useSyncExternalStore(neverChanges, () => true, () => false);
