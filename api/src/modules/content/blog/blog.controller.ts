import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import type { AuthUser } from '../../../common/decorators/auth.decorators';
import {
  CurrentUser,
  RequirePermission,
} from '../../../common/decorators/auth.decorators';
import {
  BlogListQueryDto,
  CreateBlogPostDto,
  UpdateBlogPostDto,
} from './blog.dto';
import { BlogService } from './blog.service';

@ApiTags('Admin · Blog')
@Controller('admin/blog-posts')
export class BlogController {
  constructor(private readonly blog: BlogService) {}

  @Get()
  @RequirePermission('blog', 'view')
  list(@Query() query: BlogListQueryDto) {
    return this.blog.list(query);
  }

  @Get(':id')
  @RequirePermission('blog', 'view')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.blog.findOne(id);
  }

  @Post()
  @RequirePermission('blog', 'create')
  create(@Body() dto: CreateBlogPostDto, @CurrentUser() user: AuthUser) {
    return this.blog.create(dto, user.id);
  }

  @Patch(':id')
  @RequirePermission('blog', 'update')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateBlogPostDto,
  ) {
    return this.blog.update(id, dto);
  }

  @Delete(':id')
  @RequirePermission('blog', 'delete')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.blog.remove(id);
  }
}
