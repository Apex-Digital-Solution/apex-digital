import { Controller, Get, Header, Param, Query } from '@nestjs/common';
import { ApiOperation, ApiParam, ApiTags } from '@nestjs/swagger';
import { Public } from '../../common/decorators/auth.decorators';
import { parseLocale } from '../../common/i18n/localized';
import {
  PublicBlogQueryDto,
  PublicLocaleQueryDto,
  PublicProjectsQueryDto,
} from './public.dto';
import { PublicService } from './public.service';

const CACHE = 'public, max-age=60, s-maxage=60, stale-while-revalidate=600';
const SLUG = new RegExp('^[a-z0-9-]{1,160}$');

@ApiTags('Public')
@Public()
@Controller('public')
export class PublicController {
  constructor(private readonly content: PublicService) {}

  @Get('site')
  @Header('Cache-Control', CACHE)
  @ApiOperation({
    summary: 'Brand, logo, contact details, navigation and service menu',
  })
  site(@Query() q: PublicLocaleQueryDto) {
    return this.content.site(parseLocale(q.locale));
  }

  @Get('home')
  @Header('Cache-Control', CACHE)
  @ApiOperation({ summary: 'Everything the home page renders' })
  home(@Query() q: PublicLocaleQueryDto) {
    return this.content.home(parseLocale(q.locale));
  }

  @Get('about')
  @Header('Cache-Control', CACHE)
  @ApiOperation({ summary: 'About page with team, stats and clients' })
  about(@Query() q: PublicLocaleQueryDto) {
    return this.content.about(parseLocale(q.locale));
  }

  @Get('approach')
  @Header('Cache-Control', CACHE)
  approach(@Query() q: PublicLocaleQueryDto) {
    return this.content.approach(parseLocale(q.locale));
  }

  @Get('services')
  @Header('Cache-Control', CACHE)
  services(@Query() q: PublicLocaleQueryDto) {
    return this.content.services(parseLocale(q.locale));
  }

  @Get('services/:slug')
  @Header('Cache-Control', CACHE)
  @ApiParam({ name: 'slug', example: 'web-development' })
  service(@Param('slug') slug: string, @Query() q: PublicLocaleQueryDto) {
    return this.content.service(this.slug(slug), parseLocale(q.locale));
  }

  @Get('projects')
  @Header('Cache-Control', CACHE)
  @ApiOperation({
    summary:
      'Projects (optionally filtered by service), filter list and clients',
  })
  projects(@Query() q: PublicProjectsQueryDto) {
    return this.content.projects(parseLocale(q.locale), q.service);
  }

  @Get('blog')
  @Header('Cache-Control', CACHE)
  blog(@Query() q: PublicBlogQueryDto) {
    return this.content.blog(parseLocale(q.locale), q);
  }

  @Get('blog/:slug')
  @Header('Cache-Control', CACHE)
  @ApiParam({ name: 'slug', example: 'why-your-business-needs-a-fast-website' })
  post(@Param('slug') slug: string, @Query() q: PublicLocaleQueryDto) {
    return this.content.post(this.slug(slug), parseLocale(q.locale));
  }

  @Get('contact')
  @Header('Cache-Control', CACHE)
  contact(@Query() q: PublicLocaleQueryDto) {
    return this.content.contact(parseLocale(q.locale));
  }

  @Get('pages/:key')
  @Header('Cache-Control', CACHE)
  @ApiParam({ name: 'key', example: 'about' })
  @ApiOperation({
    summary: 'Any page: SEO + visible sections keyed by section key',
  })
  page(@Param('key') key: string, @Query() q: PublicLocaleQueryDto) {
    return this.content.page(this.slug(key), parseLocale(q.locale));
  }

  @Get('sitemap')
  @Header('Cache-Control', CACHE)
  @ApiOperation({ summary: 'Slugs and last-modified dates for sitemap.xml' })
  sitemap() {
    return this.content.sitemap();
  }

  /** Reject junk early instead of querying with it (returns 404 like an unknown slug). */
  private slug(value: string) {
    return SLUG.test(value) ? value : '__invalid__';
  }
}
