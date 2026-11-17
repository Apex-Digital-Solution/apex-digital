import { OrderedListQueryDto } from './pagination';
import { PublishedFilter } from './content-decorators';

/** Admin list query for publishable, orderable content collections. */
export class ContentListQueryDto extends OrderedListQueryDto {
  @PublishedFilter()
  published?: boolean;
}

export const publishedWhere = (published?: boolean) =>
  published === undefined ? {} : { isPublished: published };
