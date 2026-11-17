import type { INestApplication } from '@nestjs/common';
import { DocumentBuilder, OpenAPIObject, SwaggerModule } from '@nestjs/swagger';
import { REFRESH_COOKIE } from './modules/auth/auth.constants';

export function buildOpenApiDocument(app: INestApplication): OpenAPIObject {
  const config = new DocumentBuilder()
    .setTitle('Apex Digital API')
    .setDescription(
      [
        'Content API for the Apex Digital website and admin panel.',
        '',
        '* **Public** endpoints (`/public/*`) feed the marketing site. Pass `?locale=en|my`; localised fields come back as plain strings.',
        '* **Admin** endpoints (`/admin/*`) require a Bearer access token and the matching `module:action` permission. Localised fields are `{ en, my }` objects.',
        '* **Auth**: `POST /auth/login` returns a 15-minute access token and sets an httpOnly refresh cookie; call `POST /auth/refresh` to rotate it.',
        '',
        'Responses are wrapped as `{ data }`, lists as `{ data, meta }`. Errors are `{ statusCode, error, message, path, timestamp }`.',
      ].join('\n'),
    )
    .setVersion('1.0.0')
    .addBearerAuth({ type: 'http', scheme: 'bearer', bearerFormat: 'JWT' })
    .addCookieAuth(REFRESH_COOKIE)
    .build();
  return SwaggerModule.createDocument(app, config, {
    operationIdFactory: (controllerKey, methodKey) =>
      `${controllerKey.replace(/Controller$/, '')}_${methodKey}`,
  });
}

export function setupSwagger(app: INestApplication) {
  SwaggerModule.setup('docs', app, () => buildOpenApiDocument(app), {
    jsonDocumentUrl: 'docs/openapi.json',
    swaggerOptions: {
      persistAuthorization: true,
      displayRequestDuration: true,
    },
    customSiteTitle: 'Apex Digital API',
  });
}
