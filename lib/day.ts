// The page is one day. Each section carries the time it happens at (data-clock="HH:MM"), and
// scrolling moves the clock between them. The sky and the rail at the bottom both read it here.

export type Moment = { element: HTMLElement; minutes: number; label: string };

export type DayReading = {
  /** Minutes after midnight at the middle of the screen. */
  minutes: number;
  /** The moments on the page, in order. */
  moments: Moment[];
  /** Index of the moment nearest the middle of the screen. */
  nearest: number;
};

function parseClock(text: string): number {
  const [hours, minutes] = text.split(":").map(Number);
  return hours * 60 + minutes;
}

export function formatClock(minutes: number): string {
  const rounded = Math.round(minutes);
  const hours = Math.floor(rounded / 60) % 24;
  const hour12 = hours % 12 === 0 ? 12 : hours % 12;
  return `${hour12}:${String(rounded % 60).padStart(2, "0")} ${hours < 12 ? "AM" : "PM"}`;
}

function findMoments(): Moment[] {
  return Array.from(document.querySelectorAll<HTMLElement>("[data-clock]")).map((element) => ({
    element,
    minutes: parseClock(element.dataset.clock!),
    label: element.dataset.label ?? "",
  }));
}

function read(moments: Moment[]): DayReading {
  const middle = window.innerHeight / 2;
  const pageEnd = document.documentElement.scrollHeight - window.scrollY;
  // How far each moment's own middle is from the middle of the screen. The last moment can't
  // scroll up to the middle when it is shorter than the screen, so it counts from the page's end.
  const offsets = moments.map(({ element }, index) => {
    const box = element.getBoundingClientRect();
    const center = box.top + box.height / 2;
    return (index === moments.length - 1 ? Math.min(center, pageEnd - middle) : center) - middle;
  });

  let nearest = 0;
  offsets.forEach((offset, index) => {
    if (Math.abs(offset) < Math.abs(offsets[nearest])) nearest = index;
  });

  let minutes = moments[0]?.minutes ?? 8 * 60;
  const last = moments.length - 1;
  if (last >= 0 && offsets[last] <= 0) {
    minutes = moments[last].minutes;
  } else {
    for (let index = 0; index < last; index += 1) {
      if (offsets[index] <= 0 && offsets[index + 1] > 0) {
        const amount = -offsets[index] / (offsets[index + 1] - offsets[index]);
        minutes = moments[index].minutes + (moments[index + 1].minutes - moments[index].minutes) * amount;
      }
    }
  }
  return { minutes, moments, nearest };
}

type Listener = (reading: DayReading) => void;
const listeners = new Set<Listener>();
let moments: Moment[] = [];
let frame = 0;

function publish() {
  frame = 0;
  if (moments.length === 0 || !moments[0].element.isConnected) moments = findMoments();
  const reading = read(moments);
  listeners.forEach((listener) => listener(reading));
}

function schedule() {
  if (frame === 0) frame = requestAnimationFrame(publish);
}

/** Calls `listener` now and whenever scrolling or resizing moves the clock. Returns how to stop. */
export function watchDay(listener: Listener): () => void {
  if (listeners.size === 0) {
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
  }
  listeners.add(listener);
  schedule();
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      cancelAnimationFrame(frame);
      frame = 0;
      moments = [];
    }
  };
}
