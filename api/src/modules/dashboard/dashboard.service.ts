import { Injectable } from '@nestjs/common';
import { AuthUser } from '../../common/decorators/auth.decorators';
import { PrismaService } from '../../prisma/prisma.service';

/** Overview numbers for the admin home screen, limited to what the user may view. */
@Injectable()
export class DashboardService {
  constructor(private readonly prisma: PrismaService) {}

  async summary(user: AuthUser) {
    const can = (module: string) =>
      user.isSuperAdmin || user.permissions.includes(`${module}:view`);
    const count = <T>(module: string, query: () => Promise<T>) =>
      can(module) ? query() : Promise.resolve(null);

    const [
      services,
      projects,
      clients,
      team,
      testimonials,
      posts,
      media,
      users,
      newMessages,
      recentMessages,
    ] = await Promise.all([
      count('services', () => this.prisma.service.count()),
      count('projects', () => this.prisma.project.count()),
      count('clients', () => this.prisma.client.count()),
      count('team', () => this.prisma.teamMember.count()),
      count('testimonials', () => this.prisma.testimonial.count()),
      count('blog', () =>
        this.prisma.blogPost.count({ where: { status: 'PUBLISHED' } }),
      ),
      count('media', () => this.prisma.media.count()),
      count('users', () => this.prisma.user.count()),
      count('messages', () =>
        this.prisma.contactMessage.count({ where: { status: 'NEW' } }),
      ),
      count('messages', () =>
        this.prisma.contactMessage.findMany({
          orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
          take: 5,
          select: {
            id: true,
            name: true,
            email: true,
            service: true,
            status: true,
            createdAt: true,
          },
        }),
      ),
    ]);

    return {
      counts: {
        services,
        projects,
        clients,
        team,
        testimonials,
        publishedPosts: posts,
        media,
        users,
        newMessages,
      },
      recentMessages,
    };
  }
}
