import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiCreatedResponse,
  ApiHeader,
  ApiInternalServerErrorResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { ApiErrorResponseDto } from '../common/api-error-response.dto.js';
import { ValidateIdPipe } from '../validate-id/validate-id.pipe.js';
import type { Course } from './course.interface.js';
import { CourseResponseDto } from './course-response.dto.js';
import { CoursesService } from './courses.service.js';
import { CreateCourseDto } from './create-course.dto.js';
import { UpdateCourseDto } from './update-course.dto.js';
import { AuthGuard } from '../auth/auth.guard.js';

@Controller('courses')
@ApiTags('Courses')
export class CoursesController {
  constructor(private readonly coursesService: CoursesService) {}

  @Post()
  @UseGuards(AuthGuard)
  @ApiOperation({ summary: 'Create a course' })
  @ApiHeader({ name: 'x-authenticated', required: true, description: 'Must be set to true' })
  @ApiCreatedResponse({ description: 'Course created', type: CourseResponseDto })
  @ApiBadRequestResponse({ description: 'Invalid course fields or category ID', type: ApiErrorResponseDto })
  @ApiUnauthorizedResponse({ description: 'Authentication header is missing or invalid', type: ApiErrorResponseDto })
  @ApiInternalServerErrorResponse({ description: 'Unexpected server error', type: ApiErrorResponseDto })
  createCourse(@Body() createCourse: CreateCourseDto): Course {
    return this.coursesService.createCourse(createCourse);
  }

  @Get()
  @ApiOperation({ summary: 'Get all courses' })
  @ApiOkResponse({ description: 'Courses returned', type: CourseResponseDto, isArray: true })
  @ApiInternalServerErrorResponse({ description: 'Unexpected server error', type: ApiErrorResponseDto })
  getAllCourses(): Course[] {
    return this.coursesService.getCourses();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a course by ID' })
  @ApiParam({ name: 'id', schema: { type: 'integer', minimum: 1 }, description: 'Positive course ID' })
  @ApiOkResponse({ description: 'Course returned', type: CourseResponseDto })
  @ApiBadRequestResponse({ description: 'Course ID must be a positive integer', type: ApiErrorResponseDto })
  @ApiNotFoundResponse({ description: 'Course does not exist', type: ApiErrorResponseDto })
  @ApiInternalServerErrorResponse({ description: 'Unexpected server error', type: ApiErrorResponseDto })
  getCoursesById(@Param('id', ValidateIdPipe) id: number): Course {
    return this.coursesService.getCoursesById(id);
  }

  @Patch(':id')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Partially update a course' })
  @ApiParam({ name: 'id', schema: { type: 'integer', minimum: 1 }, description: 'Positive course ID' })
  @ApiOkResponse({ description: 'Course updated', type: CourseResponseDto })
  @ApiBadRequestResponse({ description: 'Invalid patch body, ID, or category ID', type: ApiErrorResponseDto })
  @ApiNotFoundResponse({ description: 'Course does not exist', type: ApiErrorResponseDto })
  @ApiInternalServerErrorResponse({ description: 'Unexpected server error', type: ApiErrorResponseDto })
  patchUpdate(
    @Param('id', ValidateIdPipe) id: number,
    @Body() body: UpdateCourseDto,
  ): Course {
    return this.coursesService.updateByPatch(id, body);
  }

  @Delete(':id')
   @UseGuards(AuthGuard)
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Delete a course' })
  @ApiHeader({ name: 'x-authenticated', required: true, description: 'Must be set to true' })
  @ApiParam({ name: 'id', schema: { type: 'integer', minimum: 1 }, description: 'Positive course ID' })
  @ApiOkResponse({ description: 'Course deleted', type: CourseResponseDto })
  @ApiBadRequestResponse({ description: 'Course ID must be a positive integer', type: ApiErrorResponseDto })
  @ApiNotFoundResponse({ description: 'Course does not exist', type: ApiErrorResponseDto })
  @ApiUnauthorizedResponse({ description: 'Authentication header is missing or invalid', type: ApiErrorResponseDto })
  @ApiInternalServerErrorResponse({ description: 'Unexpected server error', type: ApiErrorResponseDto })
  deleteCourse(@Param('id', ValidateIdPipe) id: number): Course {
    return this.coursesService.deleteCourse(id);
  }
}
