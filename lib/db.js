// Mock Database Module to prevent import errors in files we might have missed
const mockDb = {
  prepare: () => ({
    get: () => null,
    all: () => [],
    run: () => ({ lastInsertRowid: 1, changes: 1 })
  }),
  exec: () => {},
  transaction: (fn) => () => { fn(); },
  pragma: () => {}
};

export default mockDb;
