import { vi, it, expect } from 'vitest';
import {
  GraphQLError,
  GraphQLNonNull,
  GraphQLObjectType,
  GraphQLSchema,
  GraphQLString,
} from 'graphql';
import { createTHandler } from './thandler';
import { schema } from './fixtures/simple';

it.each(['schema', 'context', 'onSubscribe', 'onOperation'])(
  'should use the response returned from %s',
  async (option) => {
    const { request } = createTHandler({
      [option]: () => {
        return [null, { status: 418, statusText: '' }];
      },
    });

    const [body, init] = await request('GET', { query: '{ __typename }' });

    expect(body).toBeNull();
    expect(init.status).toBe(418);
  },
);

it('should report graphql errors returned from onSubscribe', async () => {
  const { request } = createTHandler({
    onSubscribe: () => {
      return [new GraphQLError('Woah!')];
    },
  });

  await expect(request('GET', { query: '{ __typename }' })).resolves
    .toMatchInlineSnapshot(`
    [
      "{"errors":[{"message":"Woah!"}]}",
      {
        "headers": {
          "content-type": "application/graphql-response+json; charset=utf-8",
        },
        "status": 400,
        "statusText": "Bad Request",
      },
    ]
  `);
});

it('should respond with result returned from onSubscribe', async () => {
  const onOperationFn = vi.fn();
  const { request } = createTHandler({
    onSubscribe: () => {
      return { data: { __typename: 'Query' } };
    },
    onOperation: onOperationFn,
  });

  await expect(request('GET', { query: '{ __typename }' })).resolves
    .toMatchInlineSnapshot(`
    [
      "{"data":{"__typename":"Query"}}",
      {
        "headers": {
          "content-type": "application/graphql-response+json; charset=utf-8",
        },
        "status": 200,
        "statusText": "OK",
      },
    ]
  `);
  expect(onOperationFn).not.toBeCalled(); // early result, operation did not happen
});

it.each(['schema', 'context', 'onSubscribe', 'onOperation'])(
  'should provide the request context to %s',
  async (option) => {
    const optionFn = vi.fn();

    const context = {};
    const { handler } = createTHandler({
      [option]: optionFn,
    });

    await handler({
      method: 'GET',
      url:
        'http://localhost?' +
        new URLSearchParams({ query: '{ __typename }' }).toString(),
      headers: {},
      body: null,
      raw: null,
      context,
    }).catch(() => {
      // schema option breaks, but we don't care
    });

    expect(optionFn.mock.lastCall?.[0].context).toBe(context);
  },
);

it('should respond with error if execution result is iterable', async () => {
  const { request } = createTHandler({
    execute: () => {
      return {
        [Symbol.asyncIterator]() {
          return this;
        },
      } as any;
    },
  });

  await expect(request('GET', { query: '{ __typename }' })).resolves
    .toMatchInlineSnapshot(`
    [
      "{"errors":[{"message":"Subscriptions are not supported"}]}",
      {
        "headers": {
          "content-type": "application/graphql-response+json; charset=utf-8",
        },
        "status": 400,
        "statusText": "Bad Request",
      },
    ]
  `);
});

it('should correctly serialise execution result errors', async () => {
  const { request } = createTHandler({ schema });

  const [body, init] = await request('GET', {
    query: 'query ($num: Int) { num(num: $num) }',
    variables: { num: 'foo' },
  });

  expect(JSON.parse(body!)).toEqual({
    errors: [
      {
        message: expect.stringContaining(
          'Int cannot represent non-integer value: "foo"',
        ),
        locations: [{ line: 1, column: 8 }],
      },
    ],
  });
  expect(init).toEqual({
    headers: {
      'content-type': 'application/graphql-response+json; charset=utf-8',
    },
    status: 200,
    statusText: 'OK',
  });
});

it('should append the provided validation rules array', async () => {
  const { request } = createTHandler({
    validationRules: [
      (ctx) => {
        ctx.reportError(new GraphQLError('Woah!'));
        return {};
      },
    ],
  });

  await expect(request('GET', { query: '{ idontexist }' })).resolves
    .toMatchInlineSnapshot(`
    [
      "{"errors":[{"message":"Woah!"},{"message":"Cannot query field \\"idontexist\\" on type \\"Query\\".","locations":[{"line":1,"column":3}]}]}",
      {
        "headers": {
          "content-type": "application/graphql-response+json; charset=utf-8",
        },
        "status": 400,
        "statusText": "Bad Request",
      },
    ]
  `);
});

it('should replace the validation rules when providing a function', async () => {
  const { request } = createTHandler({
    validationRules: () => [
      (ctx) => {
        ctx.reportError(new GraphQLError('Woah!'));
        return {};
      },
    ],
  });

  await expect(request('GET', { query: '{ idontexist }' })).resolves
    .toMatchInlineSnapshot(`
    [
      "{"errors":[{"message":"Woah!"}]}",
      {
        "headers": {
          "content-type": "application/graphql-response+json; charset=utf-8",
        },
        "status": 400,
        "statusText": "Bad Request",
      },
    ]
  `);
});

it('should print plain errors in detail', async () => {
  const { handler } = createTHandler({ schema });

  await expect(
    handler({
      method: 'POST',
      url: 'http://localhost',
      headers: { 'content-type': 'application/json' },
      body: null, // missing body
      raw: null,
      context: null,
    }),
  ).resolves.toMatchInlineSnapshot(`
    [
      "{"errors":[{"message":"Missing body"}]}",
      {
        "headers": {
          "content-type": "application/json; charset=utf-8",
        },
        "status": 400,
        "statusText": "Bad Request",
      },
    ]
  `);
});

it('should format errors using the formatter', async () => {
  const formatErrorFn = vi.fn((_err) => new Error('Formatted'));
  const { request } = createTHandler({
    formatError: formatErrorFn,
  });
  await expect(request('GET', { query: '{ idontexist }' })).resolves
    .toMatchInlineSnapshot(`
    [
      "{"errors":[{"message":"Formatted"}]}",
      {
        "headers": {
          "content-type": "application/graphql-response+json; charset=utf-8",
        },
        "status": 400,
        "statusText": "Bad Request",
      },
    ]
  `);
  expect(formatErrorFn).toBeCalledTimes(1);
  expect(formatErrorFn.mock.lastCall?.[0]).toMatchInlineSnapshot(
    `[GraphQLError: Cannot query field "idontexist" on type "Query".]`,
  );
});

it('should respect plain errors toJSON implementation', async () => {
  class MyError extends Error {
    constructor(msg: string) {
      super(msg);
    }
    toJSON() {
      return {
        message: this.message,
        toJSON: 'used',
      };
    }
  }
  const formatErrorFn = vi.fn((_err) => new MyError('Custom toJSON'));
  const { request } = createTHandler({
    formatError: formatErrorFn,
  });
  await expect(request('GET', { query: '{ idontexist }' })).resolves
    .toMatchInlineSnapshot(`
    [
      "{"errors":[{"message":"Custom toJSON","toJSON":"used"}]}",
      {
        "headers": {
          "content-type": "application/graphql-response+json; charset=utf-8",
        },
        "status": 400,
        "statusText": "Bad Request",
      },
    ]
  `);
});

it('should use the custom request params parser', async () => {
  const { handler } = createTHandler({
    parseRequestParams() {
      return {
        query: '{ hello }',
      };
    },
  });

  await expect(
    handler({
      // different methods and content-types are not disallowed by the spec
      method: 'PUT',
      url: 'http://localhost',
      headers: { 'content-type': 'application/lol' },
      body: null,
      raw: null,
      context: null,
    }),
  ).resolves.toMatchInlineSnapshot(`
    [
      "{"data":{"hello":"world"}}",
      {
        "headers": {
          "content-type": "application/json; charset=utf-8",
        },
        "status": 200,
        "statusText": "OK",
      },
    ]
  `);
});

it('should use the response returned from the custom request params parser', async () => {
  const { request } = createTHandler({
    parseRequestParams() {
      return [
        'Hello',
        { status: 200, statusText: 'OK', headers: { 'x-hi': 'there' } },
      ];
    },
  });

  await expect(request('GET', { query: '{ __typename }' })).resolves
    .toMatchInlineSnapshot(`
    [
      "Hello",
      {
        "headers": {
          "x-hi": "there",
        },
        "status": 200,
        "statusText": "OK",
      },
    ]
  `);
});

it('should report thrown Error from custom request params parser', async () => {
  const { request } = createTHandler({
    parseRequestParams() {
      throw new Error('Wrong.');
    },
  });

  await expect(request('GET', { query: '{ __typename }' })).resolves
    .toMatchInlineSnapshot(`
    [
      "{"errors":[{"message":"Wrong."}]}",
      {
        "headers": {
          "content-type": "application/json; charset=utf-8",
        },
        "status": 400,
        "statusText": "Bad Request",
      },
    ]
  `);
});

it('should report thrown GraphQLError from custom request params parser', async () => {
  const { request } = createTHandler({
    parseRequestParams() {
      throw new GraphQLError('Wronger.');
    },
  });

  await expect(
    request(
      'GET',
      { query: '{ __typename }' },
      { accept: 'application/graphql-response+json' },
    ),
  ).resolves.toMatchInlineSnapshot(`
    [
      "{"errors":[{"message":"Wronger."}]}",
      {
        "headers": {
          "content-type": "application/graphql-response+json; charset=utf-8",
        },
        "status": 400,
        "statusText": "Bad Request",
      },
    ]
  `);

  await expect(
    request('GET', { query: '{ __typename }' }, { accept: 'application/json' }),
  ).resolves.toMatchInlineSnapshot(`
    [
      "{"errors":[{"message":"Wronger."}]}",
      {
        "headers": {
          "content-type": "application/json; charset=utf-8",
        },
        "status": 200,
        "statusText": "OK",
      },
    ]
  `);
});

it('should use the default if nothing is returned from the custom request params parser', async () => {
  const { request } = createTHandler({
    parseRequestParams() {
      return;
    },
  });

  await expect(request('GET', { query: '{ __typename }' })).resolves
    .toMatchInlineSnapshot(`
    [
      "{"data":{"__typename":"Query"}}",
      {
        "headers": {
          "content-type": "application/graphql-response+json; charset=utf-8",
        },
        "status": 200,
        "statusText": "OK",
      },
    ]
  `);
});

it.each([
  'application/json;q=0',
  'application/xml, application/graphql-response+json;q=0',
  '*/*;q=0',
  'application/*;q=0, */*;q=1',
])('should respond with 406 for Accept: %s', async (accept) => {
  const { request } = createTHandler();
  const [, init] = await request(
    'GET',
    { query: '{ __typename }' },
    { accept },
  );

  expect(init.status).toBe(406);
});

it.each([
  [
    'application/json;q=0, application/graphql-response+json;q=1',
    'application/graphql-response+json',
  ],
  [
    'application/graphql-response+json; q=0.1, application/json',
    'application/json',
  ],
  [
    'application/json;q=0.9, application/graphql-response+json;q=0.2',
    'application/json',
  ],
  [
    'application/json;q=0.5, application/graphql-response+json;q=0.5',
    'application/json',
  ],
  [
    'application/graphql-response+json;q=0.5, application/json;q=0.5',
    'application/graphql-response+json',
  ],
  [
    '*/*;q=0.2, application/graphql-response+json;q=0.8',
    'application/graphql-response+json',
  ],
  [
    'application/graphql-response+json;q=0.2, application/*;q=0.8',
    'application/json',
  ],
  ['*/*;q=0.5, application/json;q=0.5', 'application/json'],
  ['application/json;q=0, */*;q=1', 'application/graphql-response+json'],
])('should negotiate Accept: %s as %s', async (accept, mediaType) => {
  const { request } = createTHandler();
  const [, init] = await request(
    'GET',
    { query: '{ __typename }' },
    { accept },
  );

  expect(init.headers?.['content-type']).toBe(`${mediaType}; charset=utf-8`);
});

it('should accept both utf-8 and utf8 charsets ', async () => {
  const { request } = createTHandler();

  await expect(
    request(
      'GET',
      { query: '{ __typename }' },
      { accept: 'application/json; charset=utf8' },
    ),
  ).resolves.toMatchInlineSnapshot(`
    [
      "{"data":{"__typename":"Query"}}",
      {
        "headers": {
          "content-type": "application/json; charset=utf-8",
        },
        "status": 200,
        "statusText": "OK",
      },
    ]
  `);

  await expect(
    request(
      'GET',
      { query: '{ __typename }' },
      { accept: 'application/json; charset=utf-8' },
    ),
  ).resolves.toMatchInlineSnapshot(`
    [
      "{"data":{"__typename":"Query"}}",
      {
        "headers": {
          "content-type": "application/json; charset=utf-8",
        },
        "status": 200,
        "statusText": "OK",
      },
    ]
  `);
});

it('should accept reordered and quoted Content-Type parameters', async () => {
  const { handler } = createTHandler();
  const body = JSON.stringify({ query: '{ hello }' });

  for (const contentType of [
    'application/json; charset=utf-8; v=1',
    'application/json; v=1; charset=utf-8',
    'application/json; v=1',
    'application/json; charset="utf-8"',
  ]) {
    await expect(
      handler({
        method: 'POST',
        url: 'http://localhost',
        headers: {
          accept: 'application/json',
          'content-type': contentType,
        },
        body,
        raw: null,
        context: null,
      }),
    ).resolves.toEqual([
      '{"data":{"hello":"world"}}',
      {
        headers: {
          'content-type': 'application/json; charset=utf-8',
        },
        status: 200,
        statusText: 'OK',
      },
    ]);
  }
});

it('should accept quoted charset in Accept', async () => {
  const { request } = createTHandler();

  await expect(
    request(
      'GET',
      { query: '{ __typename }' },
      { accept: 'application/json; charset="utf-8"' },
    ),
  ).resolves.toEqual([
    '{"data":{"__typename":"Query"}}',
    {
      headers: {
        'content-type': 'application/json; charset=utf-8',
      },
      status: 200,
      statusText: 'OK',
    },
  ]);
});

it('should reject unsupported charsets even after other parameters', async () => {
  const { request } = createTHandler();
  const body = { query: '{ hello }' };

  for (const charset of ['"iso-8859-1"', "'utf-8'"]) {
    const mediaType = `application/json; v=1; charset=${charset}`;
    const [, post] = await request('POST', body, { 'content-type': mediaType });
    expect(post.status).toBe(415);
    const [, get] = await request('GET', body, { accept: mediaType });
    expect(get.status).toBe(406);
  }
});

it('should not truncate GET query strings at a second "?"', async () => {
  const echoSchema = new GraphQLSchema({
    query: new GraphQLObjectType({
      name: 'Query',
      fields: {
        hello: {
          type: new GraphQLNonNull(GraphQLString),
          args: { q: { type: GraphQLString } },
          resolve: (_src, { q }: { q?: string | null }) => q ?? 'world',
        },
      },
    }),
  });
  const { handler } = createTHandler({ schema: echoSchema });

  await expect(
    handler({
      method: 'GET',
      // encodeURI keeps a literal "?" in the query component
      url: encodeURI('http://localhost?query={hello(q:"why?")}'),
      headers: { accept: 'application/json' },
      body: null,
      raw: null,
      context: null,
    }),
  ).resolves.toEqual([
    '{"data":{"hello":"why?"}}',
    {
      headers: {
        'content-type': 'application/json; charset=utf-8',
      },
      status: 200,
      statusText: 'OK',
    },
  ]);

  await expect(
    handler({
      method: 'GET',
      url: encodeURI(
        'http://localhost?variables={"q":"why?"}&query=query($q:String){hello(q:$q)}',
      ),
      headers: { accept: 'application/json' },
      body: null,
      raw: null,
      context: null,
    }),
  ).resolves.toEqual([
    '{"data":{"hello":"why?"}}',
    {
      headers: {
        'content-type': 'application/json; charset=utf-8',
      },
      status: 200,
      statusText: 'OK',
    },
  ]);
});
