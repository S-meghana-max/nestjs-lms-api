
import {
    Body,
    Controller,
    Delete,
    Get,
    Param,
    ParseBoolPipe,
    Patch,
    Post,
    Put,
    Query,
    DefaultValuePipe,
    UseInterceptors
} from '@nestjs/common';

import { UsersService } from './users.service.js';
import { CreateUserDto } from './create-user.dto.js';
import { ReplaceUserDto, UpdateUserDto } from './update-user.dto.js';
import { UppercasePipe } from '../uppercase/uppercase.pipe.js';
import { ValidateIdPipe } from '../validate-id/validate-id.pipe.js';
import { LoggingInterceptor } from '../logging/logging.interceptor.js';
import { UpdateUserCourseTransactionDto } from './update-user-course-transaction.dto.js';
import {
    ApiBadRequestResponse,
    ApiCreatedResponse,
    ApiInternalServerErrorResponse,
    ApiNotFoundResponse,
    ApiOkResponse,
    ApiOperation,
    ApiParam,
    ApiTags,
} from '@nestjs/swagger';
import { ApiErrorResponseDto } from '../common/api-error-response.dto.js';

@ApiTags('Users')
@Controller('users')
@UseInterceptors(LoggingInterceptor)
export class UsersController {

    constructor(private usersService: UsersService) {}

    @Get()
    @ApiOperation({ summary: 'Get the sample user names' })
    @ApiOkResponse({ description: 'User names returned' })
    @ApiInternalServerErrorResponse({ description: 'Unexpected server error', type: ApiErrorResponseDto })
    getHello() {
        return this.usersService.getUsers();
    }


    @Get('pagination')
    @ApiOperation({ summary: 'Get the requested page information' })
    @ApiOkResponse({ description: 'Page information returned' })
    @ApiInternalServerErrorResponse({ description: 'Unexpected server error', type: ApiErrorResponseDto })
    getPage(
        @Query('page') page: string,
        @Query('limit', new DefaultValuePipe(3)) limit: number
    ) {
        return this.usersService.getPage(
            Number(page),
            Number(limit)
        );
    }

    // CREATE
    @Post()
    @ApiOperation({ summary: 'Create a user' })
    @ApiCreatedResponse({ description: 'User created' })
    @ApiBadRequestResponse({ description: 'Invalid user fields', type: ApiErrorResponseDto })
    @ApiInternalServerErrorResponse({ description: 'Unexpected server error', type: ApiErrorResponseDto })
    createUser(@Body() createuser:CreateUserDto) {
        return this.usersService.getNewUser(createuser);
    }

    // Update a user and course together in one database transaction.
    @Post('transaction')
    @ApiOperation({ summary: 'Update a user and course in one transaction' })
    @ApiOkResponse({ description: 'User and course updated successfully' })
    @ApiBadRequestResponse({ description: 'Invalid transaction request body', type: ApiErrorResponseDto })
    @ApiNotFoundResponse({ description: 'User or course does not exist', type: ApiErrorResponseDto })
    @ApiInternalServerErrorResponse({ description: 'Unexpected server error', type: ApiErrorResponseDto })
    updateUserAndCourse(@Body() body: UpdateUserCourseTransactionDto) {
        return this.usersService.updateUserAndCourse(
            body.userId,
            body.newName,
            body.courseId,
            body.newTitle,
        );
    }

    // READ ALL
    @Get('data')
    @ApiOperation({ summary: 'Get all user records' })
    @ApiOkResponse({ description: 'Users returned' })
    @ApiInternalServerErrorResponse({ description: 'Unexpected server error', type: ApiErrorResponseDto })
    readUsers() {
        return this.usersService.readUsers();
    }

    // READ BY ID
    @Get(':id')
    @ApiOperation({ summary: 'Get a user by ID' })
    @ApiParam({ name: 'id', schema: { type: 'integer', minimum: 1 }, description: 'Positive user ID' })
    @ApiOkResponse({ description: 'User returned' })
    @ApiBadRequestResponse({ description: 'User ID must be a positive integer', type: ApiErrorResponseDto })
    @ApiNotFoundResponse({ description: 'User does not exist', type: ApiErrorResponseDto })
    @ApiInternalServerErrorResponse({ description: 'Unexpected server error', type: ApiErrorResponseDto })
    getUserDetailById(
        @Param('id', ValidateIdPipe) id: number
    ) {
        return this.usersService.getUserDetailById(id);
    }

    // UPDATE
    @Patch(':id')
    @ApiOperation({ summary: 'Partially update a user' })
    @ApiParam({ name: 'id', schema: { type: 'integer', minimum: 1 }, description: 'Positive user ID' })
    @ApiOkResponse({ description: 'User updated' })
    @ApiBadRequestResponse({ description: 'Invalid patch body or user ID', type: ApiErrorResponseDto })
    @ApiNotFoundResponse({ description: 'User does not exist', type: ApiErrorResponseDto })
    @ApiInternalServerErrorResponse({ description: 'Unexpected server error', type: ApiErrorResponseDto })
    updateUser(
        @Param('id', ValidateIdPipe) id: number,
        @Body() body: UpdateUserDto
    ) {
        return this.usersService.updateUser(id, body);
    }

@Put(':id')
@ApiOperation({ summary: 'Replace a user' })
@ApiParam({ name: 'id', schema: { type: 'integer', minimum: 1 }, description: 'Positive user ID' })
@ApiOkResponse({ description: 'User replaced' })
@ApiBadRequestResponse({ description: 'Invalid replacement body or user ID', type: ApiErrorResponseDto })
@ApiNotFoundResponse({ description: 'User does not exist', type: ApiErrorResponseDto })
@ApiInternalServerErrorResponse({ description: 'Unexpected server error', type: ApiErrorResponseDto })
replaceUser(
    @Param('id', ValidateIdPipe) id: number,
    @Body() body: ReplaceUserDto
) {
    return this.usersService.replaceUser(id, body);
}

//Delete User
@Delete(':id')
@ApiOperation({ summary: 'Delete a user' })
@ApiParam({ name: 'id', schema: { type: 'integer', minimum: 1 }, description: 'Positive user ID' })
@ApiOkResponse({ description: 'User deleted' })
@ApiBadRequestResponse({ description: 'User ID must be a positive integer', type: ApiErrorResponseDto })
@ApiNotFoundResponse({ description: 'User does not exist', type: ApiErrorResponseDto })
@ApiInternalServerErrorResponse({ description: 'Unexpected server error', type: ApiErrorResponseDto })
deleteUser(@Param('id', ValidateIdPipe) id: number) {
return this.usersService.deleteUser(id);
}


//ParseBooleanPipe
@Get('active/:active')
@ApiOperation({ summary: 'Echo the active route parameter as a boolean' })
@ApiOkResponse({ description: 'Boolean value returned' })
@ApiBadRequestResponse({ description: 'Active must be true or false', type: ApiErrorResponseDto })
getActive(@Param('active', ParseBoolPipe) active: boolean) {
    return { active, typeof: typeof active };
}
//custom pipe
@Get('name/:name')
@ApiOperation({ summary: 'Convert a name to uppercase' })
@ApiOkResponse({ description: 'Uppercase name returned' })
getName(@Param('name', UppercasePipe) name: string) {
    return name;
}
}





