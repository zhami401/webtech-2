module.exports = {
  "name": "Kharagussova Zhamilya",
  "group": "SE-2535",
  "variant": 7,
  "resource": "songs",
  "basePath": "/api/songs",
  "filter": "artist",
  "rules": {
    "title": {
      "type": "string",
      "required": true
    },
    "artist": {
      "type": "string",
      "required": true
    },
    "genre": {
      "type": "string"
    },
    "durationSec": {
      "type": "integer",
      "min": 1
    }
  }
};
