/** Id of the panel a Tabs row controls; give it to the element with role="tabpanel". */
export const tabPanelId = (idBase: string) => `${idBase}-panel`;

/** Id of one tab, for the panel's aria-labelledby. */
export const tabId = (idBase: string, id: string) => `${idBase}-tab-${id}`;
