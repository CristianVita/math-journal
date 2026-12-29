// What another page sends to the notebook: a picture to put on a page of its own (an exercise of a worksheet, to
// be solved there). Kept in memory only: the notebook is opened at once and stores it with its pages.
export interface Sent { src: string; w: number; h: number }

let waiting: Sent | null = null

export const sendToNotebook = (picture: Sent) => { waiting = picture }
export const waitingPicture = () => waiting
export const clearWaiting = () => { waiting = null }
