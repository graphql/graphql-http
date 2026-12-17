import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { GraphQLBoolean, GraphQLObjectType, GraphQLSchema } from 'graphql';
import net from 'net';
import { fetch } from '@whatwg-node/fetch';
import { serverAudits } from '../src/audits';
import { schema } from './fixtures/simple';

import http from 'http';
import http2 from 'http2';
import { createHandler as createHttp2Handler } from '../src/use/http2';
import { createHandler as createHttpHandler } from '../src/use/http';
import express from 'express';
import { createHandler as createExpressHandler } from '../src/use/express';
import fastify from 'fastify';
import { createHandler as createFastifyHandler } from '../src/use/fastify';
import Koa from 'koa';
import mount from 'koa-mount';
import {
  createHandler as createKoaHandler,
  parseRequestParams as parseKoaRequestParams,
} from '../src/use/koa';
import uWS from 'uWebSockets.js';
import { createHandler as createUWSHandler } from '../src/use/uWebSockets';
import { createHandler as createFetchHandler } from '../src/use/fetch';

type Dispose = () => Promise<void>;

const leftovers: Dispose[] = [];
afterAll(async () => {
  while (leftovers.length > 0) {
    await leftovers.pop()?.();
  }
});

function startDisposableServer(
  server: http.Server,
): [url: string, port: number, dispose: Dispose] {
  const sockets = new Set<net.Socket>();
  server.on('connection', (socket) => {
    sockets.add(socket);
    socket.once('close', () => sockets.delete(socket));
  });

  const dispose = async () => {
    for (const socket of sockets) {
      socket.destroy();
    }
    await new Promise<void>((resolve) => server.close(() => resolve()));
  };
  leftovers.push(dispose);

  if (!server.listening) {
    server.listen(0);
  }

  const { port } = server.address() as net.AddressInfo;
  const url = `http://localhost:${port}`;

  return [url, port, dispose];
}

const body = JSON.stringify({ query: '{ hello } # é' });
const maxBodySize = Buffer.byteLength(body);
const headers = { 'content-type': 'application/json' };

function testBodySize(url: () => string) {
  it('should accept a body at the size limit', async () => {
    const res = await fetch(url(), { method: 'POST', headers, body });
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ data: { hello: 'world' } });
  });

  it.each(['content-length', 'chunked'])(
    'should respond with 413 before the body ends (%s)',
    async (transfer) => {
      const status = await new Promise((resolve, reject) => {
        const req = http.request(url(), { method: 'POST', headers });
        req.on('error', reject);
        req.on('response', (res) => {
          resolve(res.statusCode);
          req.destroy();
        });
        if (transfer === 'content-length') {
          req.setHeader('content-length', maxBodySize + 1);
          req.flushHeaders();
        } else {
          req.write(body);
          req.write(' ');
        }
      });
      expect(status).toBe(413);
    },
  );
}

describe('http', () => {
  const [url, , dispose] = startDisposableServer(
    http.createServer(createHttpHandler({ schema })),
  );
  afterAll(dispose);

  const [limitedUrl] = startDisposableServer(
    http.createServer(createHttpHandler({ schema, maxBodySize })),
  );
  testBodySize(() => limitedUrl);

  it('should limit request bodies to 1 MiB by default', async () => {
    const res = await fetch(url, {
      method: 'POST',
      headers,
      body: body.padEnd(1024 * 1024 + 1),
    });
    expect(res.status).toBe(413);
  });

  for (const audit of serverAudits({ url, fetchFn: fetch })) {
    it(audit.name, async () => {
      const result = await audit.fn();
      if (result.status !== 'ok') {
        throw result.reason;
      }
    });
  }

  it('should allow manipulating the response from the request context', async () => {
    const [url, , dispose] = startDisposableServer(
      http.createServer(
        createHttpHandler({
          schema,
          context(req) {
            req.context.res.setHeader('x-test', 'test-x');
            return undefined;
          },
        }),
      ),
    );

    const res = await fetch(url + '?query={hello}');

    await expect(res.text()).resolves.toMatchInlineSnapshot(
      `"{"data":{"hello":"world"}}"`,
    );
    expect(res.headers.get('x-test')).toBe('test-x');

    await dispose();
  });
});

describe('http2', () => {
  it('should respond with 413 when the body exceeds the size limit', async () => {
    const server = http2
      .createServer(createHttp2Handler({ schema, maxBodySize }))
      .listen(0);
    const { port } = server.address() as net.AddressInfo;
    const client = http2.connect(`http://localhost:${port}`);
    try {
      const status = await new Promise((resolve, reject) => {
        const req = client.request({ ':method': 'POST', ...headers });
        req.on('error', reject);
        req.on('response', (headers) => resolve(headers[':status']));
        req.write(body);
        req.end(' ');
      });
      expect(status).toBe(413);
    } finally {
      client.destroy();
      server.close();
    }
  });

  it.todo('should pass all server audits');
  it.todo('should allow manipulating the response from the request context');
});

describe('express', () => {
  const app = express();
  app.all('/', createExpressHandler({ schema }));
  app.post('/limited', createExpressHandler({ schema, maxBodySize }));
  testBodySize(() => url + '/limited');

  const [url, , dispose] = startDisposableServer(app.listen(0));
  afterAll(dispose);

  for (const audit of serverAudits({ url, fetchFn: fetch })) {
    it(audit.name, async () => {
      const result = await audit.fn();
      if (result.status !== 'ok') {
        throw result.reason;
      }
    });
  }

  it('should allow manipulating the response from the request context', async () => {
    const app = express();
    app.all(
      '/',
      createExpressHandler({
        schema,
        context(req) {
          req.context.res.setHeader('x-test', 'test-x');
          return undefined;
        },
      }),
    );

    const [url, , dispose] = startDisposableServer(app.listen(0));

    const res = await fetch(url + '?query={hello}');

    await expect(res.text()).resolves.toMatchInlineSnapshot(
      `"{"data":{"hello":"world"}}"`,
    );
    expect(res.headers.get('x-test')).toBe('test-x');

    await dispose();
  });

  it('should allow manipulating the response from a resolver', async () => {
    const responseSchema = new GraphQLSchema({
      query: new GraphQLObjectType({
        name: 'Query',
        fields: {
          hello: {
            type: GraphQLBoolean,
            resolve: () => true,
          },
        },
      }),
      mutation: new GraphQLObjectType({
        name: 'Mutation',
        fields: {
          logout: {
            type: GraphQLBoolean,
            resolve: (_, __, context) => {
              context.res.setHeader('x-test', 'test-x');
              return true;
            },
          },
        },
      }),
    });

    const app = express();

    app.all(
      '/',
      createExpressHandler({
        schema: responseSchema,
        context(req) {
          return {
            res: req.context.res,
          };
        },
      }),
    );

    const [url, , dispose] = startDisposableServer(app.listen(0));

    const res = await fetch(url, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
      },
      body: JSON.stringify({
        query: 'mutation { logout }',
      }),
    });

    await expect(res.text()).resolves.toMatchInlineSnapshot(
      `"{\"data\":{\"logout\":true}}"`,
    );

    expect(res.headers.get('x-test')).toBe('test-x');

    await dispose();
  });
});

describe('fastify', () => {
  const app = fastify();

  // otherwise will throw error code 400 when json data is malformed
  app.addContentTypeParser(
    'application/json',
    { parseAs: 'string' },
    function (_, data, done) {
      done(null, String(data));
    },
  );

  app.all('/', createFastifyHandler({ schema }));

  // call ready since we're not calling listen
  app.ready();

  const [url, , dispose] = startDisposableServer(app.server);
  afterAll(dispose);

  for (const audit of serverAudits({ url, fetchFn: fetch })) {
    it(audit.name, async () => {
      const result = await audit.fn();
      if (result.status !== 'ok') {
        throw result.reason;
      }
    });
  }

  it('should allow manipulating the response from the request context', async () => {
    const app = fastify();

    app.all(
      '/',
      createFastifyHandler({
        schema,
        context(req) {
          req.context.reply.header('x-test', 'test-x');
          return undefined;
        },
      }),
    );

    // call ready since we're not calling listen
    app.ready();

    const [url, , dispose] = startDisposableServer(app.server);

    const res = await fetch(url + '?query={hello}');

    await expect(res.text()).resolves.toMatchInlineSnapshot(
      `"{"data":{"hello":"world"}}"`,
    );
    expect(res.headers.get('x-test')).toBe('test-x');

    await dispose();
  });
});

describe('fetch', () => {
  const handler = createFetchHandler({ schema });

  it('should respond with 413 for an oversized Content-Length', async () => {
    const req = new Request('http://localhost', {
      method: 'POST',
      headers: { ...headers, 'content-length': String(maxBodySize + 1) },
      body,
    });
    const res = await createFetchHandler({ schema, maxBodySize })(req);
    expect(res.status).toBe(413);
    expect(req.bodyUsed).toBe(false);
  });

  for (const audit of serverAudits({
    url: 'http://localhost',
    fetchFn: (input: any, init: any) => handler(new Request(input, init)),
  })) {
    it(audit.name, async () => {
      const result = await audit.fn();
      if (result.status !== 'ok') {
        throw result.reason;
      }
    });
  }
});

describe('koa', () => {
  const app = new Koa();
  app.use(async (ctx, next) => {
    if (ctx.path !== '/parse') return next();
    const params = await parseKoaRequestParams(ctx, { maxBodySize });
    if (params) ctx.body = params;
  });
  app.use(mount('/limited', createKoaHandler({ schema, maxBodySize })));
  app.use(mount('/', createKoaHandler({ schema })));
  testBodySize(() => url + '/limited');

  const [url, , dispose] = startDisposableServer(app.listen(0));
  afterAll(dispose);

  it('should apply the size limit when parsing request parameters directly', async () => {
    const res = await fetch(url + '/parse', {
      method: 'POST',
      headers,
      body: body + ' ',
    });
    expect(res.status).toBe(413);
  });

  for (const audit of serverAudits({ url, fetchFn: fetch })) {
    it(audit.name, async () => {
      const result = await audit.fn();
      if (result.status !== 'ok') {
        throw result.reason;
      }
    });
  }

  it('should allow manipulating the response from the request context', async () => {
    const app = new Koa();
    app.use(
      mount(
        '/',
        createKoaHandler({
          schema,
          context(req) {
            req.context.res.set('x-test', 'test-x');
            return undefined;
          },
        }),
      ),
    );

    const [url, , dispose] = startDisposableServer(app.listen(0));

    const res = await fetch(url + '?query={hello}');

    await expect(res.text()).resolves.toMatchInlineSnapshot(
      `"{"data":{"hello":"world"}}"`,
    );
    expect(res.headers.get('x-test')).toBe('test-x');

    await dispose();
  });
});

describe('uWebSockets.js', () => {
  let url = '';
  const app = uWS.App();
  beforeAll(async () => {
    // get available port by starting a temporary server
    const [availableUrl, availablePort, dispose] = startDisposableServer(
      http.createServer(),
    );
    await dispose();
    url = availableUrl;

    await new Promise<void>((resolve, reject) => {
      app
        .any('/', createUWSHandler({ schema }))
        .post('/limited', createUWSHandler({ schema, maxBodySize }))
        .listen(availablePort, (listenSocket) => {
          if (!listenSocket) {
            reject(new Error('Unavailable uWS listen socket'));
          } else {
            resolve();
          }
        });
    });
  });

  afterAll(() => {
    app.close();
  });
  testBodySize(() => url + '/limited');

  for (const audit of serverAudits({ url: () => url, fetchFn: fetch })) {
    it(audit.name, async () => {
      const result = await audit.fn();
      if (result.status !== 'ok') {
        throw result.reason;
      }
    });
  }
});
