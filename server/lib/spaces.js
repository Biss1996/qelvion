// DigitalOcean Spaces (S3-compatible) — AWS Signature V4 presigned URLs, implemented with node:crypto.
// Uploads go directly from the browser to a PRIVATE bucket via short-lived presigned PUT URLs;
// files are read back only through short-lived presigned GET URLs issued to authorised admins.
import crypto from 'node:crypto';
import { config } from '../config.js';

const hmac = (key, data) => crypto.createHmac('sha256', key).update(data).digest();
const hex = (data) => crypto.createHash('sha256').update(data).digest('hex');
const enc = (s) => encodeURIComponent(s).replace(/[!'()*]/g, (c) => '%' + c.charCodeAt(0).toString(16).toUpperCase());
const encPath = (key) => key.split('/').map(enc).join('/');

export const spacesEnabled = () => !!(config.spaces.key && config.spaces.secret && config.spaces.bucket && config.spaces.endpoint);

/**
 * Generic SigV4 query-string presigner (virtual-hosted style).
 * @param {object} o { method, host, path, region, service, accessKey, secretKey, expires, date, headers }
 */
export function presign({ method, host, path, region, service = 's3', accessKey, secretKey, expires = 300, date = new Date(), headers = {} }) {
  const amzDate = date.toISOString().replace(/[:-]|\.\d{3}/g, '');
  const day = amzDate.slice(0, 8);
  const scope = `${day}/${region}/${service}/aws4_request`;
  const allHeaders = { host, ...Object.fromEntries(Object.entries(headers).map(([k, v]) => [k.toLowerCase(), String(v).trim()])) };
  const signedHeaders = Object.keys(allHeaders).sort().join(';');
  const query = {
    'X-Amz-Algorithm': 'AWS4-HMAC-SHA256',
    'X-Amz-Credential': `${accessKey}/${scope}`,
    'X-Amz-Date': amzDate,
    'X-Amz-Expires': String(expires),
    'X-Amz-SignedHeaders': signedHeaders,
  };
  const canonicalQuery = Object.keys(query).sort().map((k) => `${enc(k)}=${enc(query[k])}`).join('&');
  const canonicalHeaders = Object.keys(allHeaders).sort().map((k) => `${k}:${allHeaders[k]}\n`).join('');
  const canonicalRequest = [method, path, canonicalQuery, canonicalHeaders, signedHeaders, 'UNSIGNED-PAYLOAD'].join('\n');
  const stringToSign = ['AWS4-HMAC-SHA256', amzDate, scope, hex(canonicalRequest)].join('\n');
  const kSigning = hmac(hmac(hmac(hmac(`AWS4${secretKey}`, day), region), service), 'aws4_request');
  const signature = crypto.createHmac('sha256', kSigning).update(stringToSign).digest('hex');
  return `https://${host}${path}?${canonicalQuery}&X-Amz-Signature=${signature}`;
}

function target(key) {
  const endpointHost = new URL(config.spaces.endpoint).host;
  return { host: `${config.spaces.bucket}.${endpointHost}`, path: '/' + encPath(key) };
}

export function presignPut(key, { contentLength, expires = 300 } = {}) {
  const t = target(key);
  return presign({ method: 'PUT', ...t, region: config.spaces.region, accessKey: config.spaces.key, secretKey: config.spaces.secret, expires, headers: contentLength ? { 'content-length': contentLength } : {} });
}

export function presignGet(key, { expires = 120 } = {}) {
  const t = target(key);
  return presign({ method: 'GET', ...t, region: config.spaces.region, accessKey: config.spaces.key, secretKey: config.spaces.secret, expires });
}

export const ALLOWED_UPLOADS = {
  pdf: 'application/pdf',
  doc: 'application/msword',
  docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  png: 'image/png',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
};
export const MAX_UPLOAD_BYTES = 10 * 1024 * 1024;
