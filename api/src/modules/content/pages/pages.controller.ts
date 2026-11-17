import { Body, Controller, Get, Param, Patch } from '@nestjs/common';
import { ApiOperation, ApiParam, ApiTags } from '@nestjs/swagger';
import { RequirePermission } from '../../../common/decorators/auth.decorators';
import { UpdatePageDto, UpdateSectionDto } from './pages.dto';
import { PagesService } from './pages.service';

const PAGE_KEYS = [
  'home',
  'about',
  'services',
  'approach',
  'projects',
  'blog',
  'contact',
];

@ApiTags('Admin · Pages & SEO')
@Controller('admin/pages')
export class PagesController {
  constructor(private readonly pages: PagesService) {}

  @Get()
  @RequirePermission('pages', 'view')
  @ApiOperation({ summary: 'All marketing pages with SEO fields' })
  list() {
    return this.pages.list();
  }

  @Get(':key')
  @RequirePermission('pages', 'view')
  @ApiParam({ name: 'key', enum: PAGE_KEYS })
  @ApiOperation({ summary: 'A page with all its content sections' })
  findOne(@Param('key') key: string) {
    return this.pages.findOne(key);
  }

  @Patch(':key')
  @RequirePermission('pages', 'update')
  @ApiParam({ name: 'key', enum: PAGE_KEYS })
  @ApiOperation({ summary: 'Update navigation label and SEO metadata' })
  update(@Param('key') key: string, @Body() dto: UpdatePageDto) {
    return this.pages.update(key, dto);
  }

  @Patch(':key/sections/:sectionKey')
  @RequirePermission('pages', 'update')
  @ApiParam({ name: 'key', enum: PAGE_KEYS })
  @ApiParam({ name: 'sectionKey', example: 'hero' })
  @ApiOperation({ summary: 'Update one content section (hero, story, CTA...)' })
  updateSection(
    @Param('key') key: string,
    @Param('sectionKey') sectionKey: string,
    @Body() dto: UpdateSectionDto,
  ) {
    return this.pages.updateSection(key, sectionKey, dto);
  }
}
