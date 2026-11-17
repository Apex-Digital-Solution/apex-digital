/**
 * Builds the OpenAPI document from the real app and converts it to a Postman v2.1 collection.
 *
 *   npm run docs:postman
 *
 * Outputs (committed to the repo):
 *   docs/openapi.json
 *   docs/apex-digital.postman_collection.json
 *   docs/apex-digital.postman_environment.json
 *
 * The collection authenticates with `{{accessToken}}`; the "Sign in" request stores the
 * token automatically, so run it first.
 */
import { mkdir, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { createApp } from '../main';
import { buildOpenApiDocument } from '../swagger';

// eslint-disable-next-line @typescript-eslint/no-require-imports
const converter = require('openapi-to-postmanv2') as {
  convert: (
    input: { type: 'json'; data: unknown },
    options: Record<string, unknown>,
    cb: (
      err: Error | null,
      result: {
        result: boolean;
        reason?: string;
        output: { data: PostmanCollection }[];
      },
    ) => void,
  ) => void;
};

interface PostmanItem {
  name: string;
  item?: PostmanItem[];
  request?: { url?: { path?: string[] }; method?: string; auth?: unknown };
  event?: unknown[];
}
interface PostmanCollection {
  info: Record<string, unknown>;
  item: PostmanItem[];
  auth?: unknown;
  variable?: { key: string; value: string; type?: string }[];
  event?: unknown[];
}

const LOGIN_TEST = [
  'const body = pm.response.json();',
  'if (body && body.data && body.data.accessToken) {',
  '  pm.collectionVariables.set("accessToken", body.data.accessToken);',
  '  pm.environment && pm.environment.set && pm.environment.set("accessToken", body.data.accessToken);',
  '}',
];

function walk(items: PostmanItem[], fn: (item: PostmanItem) => void) {
  for (const item of items) {
    fn(item);
    if (item.item) walk(item.item, fn);
  }
}

async function main() {
  process.env.SWAGGER_ENABLED = 'true';
  const app = await createApp();
  await app.init();
  const document = buildOpenApiDocument(app);
  const prefix = process.env.API_PREFIX ?? 'api/v1';
  document.servers = [{ url: `{{baseUrl}}` }];
  await app.close();

  const outDir = resolve(__dirname, '..', '..', 'docs');
  await mkdir(outDir, { recursive: true });
  await writeFile(
    join(outDir, 'openapi.json'),
    JSON.stringify(document, null, 2),
  );

  const collection = await new Promise<PostmanCollection>((ok, fail) =>
    converter.convert(
      { type: 'json', data: document },
      {
        folderStrategy: 'Tags',
        requestParametersResolution: 'Example',
        includeAuthInfoInExample: false,
      },
      (err, result) => {
        if (err || !result.result) return fail(err ?? new Error(result.reason));
        ok(result.output[0].data);
      },
    ),
  );

  collection.info.name = 'Apex Digital API';
  collection.info.description =
    'Generated from the NestJS OpenAPI document. Set `baseUrl`, run **Auth › Sign in** first — the access token is stored in `accessToken` automatically.';
  collection.auth = {
    type: 'bearer',
    bearer: [{ key: 'token', value: '{{accessToken}}', type: 'string' }],
  };
  collection.variable = [
    {
      key: 'baseUrl',
      value: `http://localhost:4000/${prefix}`,
      type: 'string',
    },
    { key: 'accessToken', value: '', type: 'string' },
  ];

  walk(collection.item, (item) => {
    const path = item.request?.url?.path?.join('/') ?? '';
    // Public and cookie endpoints don't need the bearer token
    if (
      item.request &&
      (path.startsWith('public') ||
        path.startsWith('health') ||
        /auth\/(login|refresh|logout)$/.test(path))
    ) {
      item.request.auth = { type: 'noauth' };
    }
    if (
      item.request &&
      path.endsWith('auth/login') &&
      item.request.method === 'POST'
    ) {
      item.name = 'Sign in (stores accessToken)';
      item.event = [
        {
          listen: 'test',
          script: { type: 'text/javascript', exec: LOGIN_TEST },
        },
      ];
    }
  });

  await writeFile(
    join(outDir, 'apex-digital.postman_collection.json'),
    JSON.stringify(collection, null, 2),
  );
  await writeFile(
    join(outDir, 'apex-digital.postman_environment.json'),
    JSON.stringify(
      {
        name: 'Apex Digital — Local',
        values: [
          {
            key: 'baseUrl',
            value: `http://localhost:4000/${prefix}`,
            enabled: true,
          },
          { key: 'accessToken', value: '', enabled: true },
        ],
      },
      null,
      2,
    ),
  );
  console.log(
    `Wrote ${outDir}/openapi.json and the Postman collection + environment`,
  );
}

void main().catch((err) => {
  console.error(err);
  process.exit(1);
});
