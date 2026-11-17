import { Module } from '@nestjs/common';
import { ApproachController } from './approach/approach.controller';
import { ApproachService } from './approach/approach.service';
import { BlogController } from './blog/blog.controller';
import { BlogService } from './blog/blog.service';
import { ClientsController } from './clients/clients.controller';
import { ClientsService } from './clients/clients.service';
import { ContactInfoController } from './contact-info/contact-info.controller';
import { ContactInfoService } from './contact-info/contact-info.service';
import { FaqsController } from './faqs/faqs.controller';
import { FaqsService } from './faqs/faqs.service';
import { PagesController } from './pages/pages.controller';
import { PagesService } from './pages/pages.service';
import { ProjectsController } from './projects/projects.controller';
import { ProjectsService } from './projects/projects.service';
import { ServicesController } from './services/services.controller';
import { ServicesService } from './services/services.service';
import { SettingsController } from './settings/settings.controller';
import { SettingsService } from './settings/settings.service';
import { StatsController } from './stats/stats.controller';
import { StatsService } from './stats/stats.service';
import { TeamController } from './team/team.controller';
import { TeamService } from './team/team.service';
import { TestimonialsController } from './testimonials/testimonials.controller';
import { TestimonialsService } from './testimonials/testimonials.service';

/**
 * Admin content management. Each sub-folder is one permission module with its own
 * controller (routes + permission checks), service (business logic) and DTOs (validation).
 */
@Module({
  controllers: [
    SettingsController,
    ContactInfoController,
    PagesController,
    ServicesController,
    ApproachController,
    ProjectsController,
    ClientsController,
    TeamController,
    TestimonialsController,
    StatsController,
    FaqsController,
    BlogController,
  ],
  providers: [
    SettingsService,
    ContactInfoService,
    PagesService,
    ServicesService,
    ApproachService,
    ProjectsService,
    ClientsService,
    TeamService,
    TestimonialsService,
    StatsService,
    FaqsService,
    BlogService,
  ],
})
export class ContentModule {}
