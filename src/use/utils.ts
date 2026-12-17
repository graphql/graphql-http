import type { IncomingMessage } from 'http';
import type { Http2ServerRequest } from 'http2';
import { defaultMaxBodySize, PayloadTooLarge } from '../utils';

export function readBody(
  req: IncomingMessage | Http2ServerRequest,
  maxBodySize = defaultMaxBodySize,
  parsedBody?: string | Record<string, unknown>,
) {
  // body parsers enforce their own limits
  if (parsedBody !== undefined) return parsedBody;
  if (Number(req.headers['content-length']) > maxBodySize) {
    req.resume();
    throw new PayloadTooLarge();
  }

  return new Promise<string>((resolve, reject) => {
    let body = '';
    let size = 0;
    req.setEncoding('utf-8');
    req.on('data', onData);
    req.once('end', onEnd);
    req.once('error', reject);

    function onData(chunk: string) {
      size += Buffer.byteLength(chunk);
      if (size > maxBodySize) {
        req.off('data', onData);
        req.off('end', onEnd);
        req.resume();
        reject(new PayloadTooLarge());
        return;
      }
      body += chunk;
    }

    function onEnd() {
      resolve(body);
    }
  });
}
