const updaters = [];

export function registerUpdate(fn, order = 0) {
  const entry = { fn, order };
  updaters.push(entry);
  updaters.sort((a, b) => a.order - b.order);
  return () => {
    const index = updaters.indexOf(entry);
    if (index !== -1) updaters.splice(index, 1);
  };
}

export function tick(dt, elapsed) {
  for (let i = 0; i < updaters.length; i++) {
    updaters[i].fn(dt, elapsed);
  }
}
