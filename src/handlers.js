const { randomUUID } = require('crypto');
const storage = require('./storage');
const { validate } = require('./validate');
const { sendJson, sendError, parseBody } = require('./utils');
const config = require('./config');

const base = config.basePath;

function info(req, res) {
  sendJson(res, 200, {
    name: config.name,
    group: config.group,
    variant: config.variant,
    resource: config.resource,
    endpoints: [
      'GET /', 'GET ' + base, 'GET ' + base + '/:id',
      'POST ' + base, 'PUT ' + base + '/:id',
      'PATCH ' + base + '/:id', 'DELETE ' + base + '/:id'
    ]
  });
}

async function list(req, res, { url }) {
  let records = await storage.readAll();
  if (url.searchParams.has(config.filter)) {
    const value = url.searchParams.get(config.filter).toLowerCase();
    records = records.filter(record =>
      typeof record[config.filter] === 'string' &&
      record[config.filter].toLowerCase() === value
    );
  }
  sendJson(res, 200, { count: records.length, data: records });
}

async function getOne(req, res, { id }) {
  const records = await storage.readAll();
  const record = records.find(item => item.id === id);
  if (!record) return sendError(res, 404, 'Record not found');
  sendJson(res, 200, { data: record });
}

async function readValidBody(req, res, partial = false) {
  const parsed = await parseBody(req);
  if (parsed.error) {
    sendError(res, 400, parsed.error);
    return null;
  }
  const result = validate(parsed.body, partial);
  if (result.errors.length) {
    sendError(res, 400, 'Validation failed', result.errors);
    return null;
  }
  return result.fields;
}

async function create(req, res) {
  const fields = await readValidBody(req, res);
  if (!fields) return;
  await storage.modify(async records => {
    const now = new Date().toISOString();
    const record = { id: randomUUID(), ...fields, createdAt: now, updatedAt: now };
    records.push(record);
    await storage.writeAll(records);
    sendJson(res, 201, { data: record }, { Location: base + '/' + record.id });
  });
}

async function change(req, res, id, partial) {
  await storage.modify(async records => {
    const index = records.findIndex(record => record.id === id);
    if (index === -1) return sendError(res, 404, 'Record not found');

    const fields = await readValidBody(req, res, partial);
    if (!fields) return;
    const previous = records[index];
    const record = {
      ...(partial ? previous : {}),
      id: previous.id,
      ...fields,
      createdAt: previous.createdAt,
      updatedAt: new Date().toISOString()
    };
    records[index] = record;
    await storage.writeAll(records);
    sendJson(res, 200, { data: record });
  });
}

async function replace(req, res, { id }) {
  await change(req, res, id, false);
}

async function update(req, res, { id }) {
  await change(req, res, id, true);
}

async function remove(req, res, { id }) {
  await storage.modify(async records => {
    const index = records.findIndex(record => record.id === id);
    if (index === -1) return sendError(res, 404, 'Record not found');
    records.splice(index, 1);
    await storage.writeAll(records);
    res.writeHead(204, { 'Content-Type': 'application/json; charset=utf-8' });
    res.end();
  });
}

module.exports = { info, list, getOne, create, replace, update, remove };
