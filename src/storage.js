const fs = require('fs/promises');
const path = require('path');
const { resource } = require('./config');

const directory = path.join(__dirname, '..', 'data');
const file = path.join(directory, resource + '.json');

async function readAll() {
  try {
    const content = await fs.readFile(file, 'utf8');
    const records = JSON.parse(content);
    if (!Array.isArray(records)) throw new Error('Data file must contain an array');
    return records;
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
    await fs.mkdir(directory, { recursive: true });
    try {
      await fs.writeFile(file, '[]\n', { flag: 'wx' });
      return [];
    } catch (createError) {
      if (createError.code !== 'EEXIST') throw createError;
      return readAll();
    }
  }
}

async function writeAll(records) {
  await fs.mkdir(directory, { recursive: true });
  const temporaryFile = file + '.tmp';
  await fs.writeFile(temporaryFile, JSON.stringify(records, null, 2) + '\n');
  await fs.rename(temporaryFile, file);
}

// Serialize writes to avoid losing data when requests overlap.
let queue = Promise.resolve();
function modify(operation) {
  const pending = queue.then(async () => {
    const records = await readAll();
    return operation(records);
  });
  queue = pending.catch(() => {});
  return pending;
}

module.exports = { readAll, writeAll, modify };
