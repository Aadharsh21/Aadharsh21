/*
 * Lets the takeoff scene flip your flight's status on the departures board
 * (BOARDING to DEPARTED and back when scrolling up).
 */

type Flipper = (text: string) => void;
let flipper: Flipper | null = null;
let pending: string | null = null;

export function registerStatusFlipper(fn: Flipper) {
  flipper = fn;
  if (pending) {
    fn(pending);
    pending = null;
  }
  return () => {
    if (flipper === fn) flipper = null;
  };
}

export function flipFlightStatus(text: string) {
  if (flipper) flipper(text);
  else pending = text;
}
