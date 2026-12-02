import { vi, it, expect } from 'vitest';
import { createTHandler } from './thandler';
import { RequestHeaders } from '../src/handler';
import { createClient, NetworkError } from '../src/client';
import { ExecutionResult } from 'graphql';
import { RequestParams } from '../src/common';
import { Client } from '../src/client';

function texecute<D = unknown, E = unknown>(
  client: Client,
  params: RequestParams,
): [request: Promise<ExecutionResult<D, E>>, cancel: () => void] {
  let cancel!: () => void;
  const request = new Promise<ExecutionResult<D, E>>((resolve, reject) => {
    let result: ExecutionResult<D, E>;
    cancel = client.subscribe<D, E>(params, {
      next: (data) => (result = data),
      error: reject,
      complete: () => resolve(result),
    });
  });
  return [request, cancel];
}

it('should use the provided headers', async () => {
  let headers: RequestHeaders = {};
  const { fetch } = createTHandler({
    onSubscribe: (req) => {
      headers = req.headers;
    },
  });

  const client = createClient({
    url: 'http://localhost',
    fetchFn: fetch,
    headers: async () => {
      return { 'x-some': 'header', 'content-type': 'text/plain' };
    },
  });

  const [request] = texecute(client, { query: '{ hello }' });
  await request;

  expect(headers).toBeInstanceOf(Headers);
  const actualHeaders = headers as unknown as Headers;
  expect(actualHeaders.get('x-some')).toBe('header');
  expect(actualHeaders.get('content-type')).toBe(
    'application/json; charset=utf-8',
  );
  expect(actualHeaders.get('accept')).toBe(
    'application/graphql-response+json, application/json;q=0.9',
  );
});

it.each([
  { accept: 'application/json' },
  () => ({ Accept: 'application/json' }),
  async () => ({ ACCEPT: 'application/json' }),
])('should allow overriding the accept header (%#)', async (headers) => {
  const fetch = vi.fn(createTHandler().fetch);
  const client = createClient({
    url: 'http://localhost',
    fetchFn: fetch,
    headers,
  });

  const [request] = texecute(client, { query: '{ hello }' });
  await request;

  expect(new Headers(fetch.mock.calls[0][1]?.headers).get('accept')).toBe(
    'application/json',
  );
});

it('should execute query, next the result and then complete', async () => {
  const { fetch } = createTHandler();

  const client = createClient({
    url: 'http://localhost',
    fetchFn: fetch,
  });

  const [request] = texecute(client, { query: '{ hello }' });

  const result = await request;

  expect(result).toEqual({ data: { hello: 'world' } });
});

it('should execute mutation, next the result and then complete', async () => {
  const { fetch } = createTHandler();

  const client = createClient({
    url: 'http://localhost',
    fetchFn: fetch,
  });

  const [request] = texecute(client, { query: 'mutation { dontChange }' });

  const result = await request;

  expect(result).toEqual({ data: { dontChange: 'didntChange' } });
});

it('should deliver syntax errors from the handler without retrying', async () => {
  const { fetch } = createTHandler();
  const shouldRetry = vi.fn(async () => false);

  const client = createClient({
    url: 'http://localhost',
    fetchFn: fetch,
    shouldRetry,
  });

  const [request] = texecute(client, { query: 'query {' });

  await expect(request).resolves.toMatchObject({
    errors: [{ message: expect.stringContaining('Syntax Error') }],
  });
  expect(shouldRetry).not.toHaveBeenCalled();
});

it.each([422, 500])(
  'should deliver a GraphQL response with status %i',
  async (status) => {
    const result = { errors: [{ message: 'Query failed' }] };
    const client = createClient({
      url: 'http://localhost',
      fetchFn: async () =>
        new Response(JSON.stringify(result), {
          status,
          headers: { 'content-type': 'application/graphql-response+json' },
        }),
    });

    const [request] = texecute(client, { query: '{ helo }' });

    await expect(request).resolves.toEqual(result);
  },
);

it('should report a network error for a 400 with application/json', async () => {
  const client = createClient({
    url: 'http://localhost',
    fetchFn: async () =>
      new Response('{}', {
        status: 400,
        headers: { 'content-type': 'application/json' },
      }),
  });

  const [request] = texecute(client, { query: 'query {' });

  await expect(request).rejects.toBeInstanceOf(NetworkError);
});

it('should accept case-insensitive response Content-Type media types', async () => {
  // Headers.get() lowercases values in the Fetch API, so use a custom
  // response whose get() returns the mixed-case type from the issue.
  const body = JSON.stringify({ data: { hello: 'world' } });
  const fetchFn = async () => {
    const res = new Response(body, {
      status: 200,
      headers: { 'content-type': 'application/graphql-response+json' },
    });
    return new Proxy(res, {
      get(target, prop, receiver) {
        if (prop === 'headers') {
          return {
            get(name: string) {
              if (name.toLowerCase() === 'content-type') {
                return 'Application/GraphQL-Response+JSON';
              }
              return target.headers.get(name);
            },
          };
        }
        const value = Reflect.get(target, prop, receiver);
        return typeof value === 'function' ? value.bind(target) : value;
      },
    });
  };

  const client = createClient({
    url: 'http://localhost',
    fetchFn,
  });

  const [request] = texecute(client, { query: '{ hello }' });

  await expect(request).resolves.toEqual({ data: { hello: 'world' } });
});
