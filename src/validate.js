const { rules } = require('./config');

function validDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }
  const date = new Date(value + 'T00:00:00.000Z');
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

function checkField(name, value, rule) {
  if (rule.type === 'date') {
    return validDate(value) ? null : name + ' must be a valid date (YYYY-MM-DD)';
  }

  if (rule.type === 'integer' && !Number.isInteger(value)) {
    return name + ' must be an integer';
  }
  if (rule.type === 'number' && (typeof value !== 'number' || !Number.isFinite(value))) {
    return name + ' must be a finite number';
  }
  if (rule.type === 'string' && typeof value !== 'string') {
    return name + ' must be a string';
  }
  if (rule.type === 'boolean' && typeof value !== 'boolean') {
    return name + ' must be a boolean';
  }
  if (rule.type === 'string' && rule.required && value.trim() === '') {
    return name + ' must not be empty';
  }
  if (rule.minLength !== undefined && value.length < rule.minLength) {
    return name + ' must have at least ' + rule.minLength + ' characters';
  }
  if (rule.maxLength !== undefined && value.length > rule.maxLength) {
    return name + ' must have at most ' + rule.maxLength + ' characters';
  }
  if (rule.enum && !rule.enum.includes(value)) {
    return name + ' must be one of: ' + rule.enum.join(', ');
  }
  if (rule.contains && !value.includes(rule.contains)) {
    return name + ' must contain ' + rule.contains;
  }
  if (rule.min !== undefined && value < rule.min) {
    return name + ' must be at least ' + rule.min;
  }
  if (rule.exclusiveMin !== undefined && value <= rule.exclusiveMin) {
    return name + ' must be greater than ' + rule.exclusiveMin;
  }
  const max = rule.max === 'currentYear' ? new Date().getFullYear() : rule.max;
  if (max !== undefined && value > max) {
    return name + ' must be at most ' + max;
  }
  return null;
}

function validate(body, partial = false) {
  const errors = [];
  const fields = {};

  for (const [name, rule] of Object.entries(rules)) {
    if (!Object.hasOwn(body, name)) {
      if (!partial && rule.required) errors.push(name + ' is required');
      continue;
    }

    const error = checkField(name, body[name], rule);
    if (error) errors.push(error);
    else fields[name] = body[name];
  }

  // Unknown fields and server-managed fields are not copied.
  return { errors, fields };
}

module.exports = { validate };
