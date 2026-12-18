import { Body, Controller, Get, HttpException, HttpStatus, InternalServerErrorException, NotFoundException, Post, UnauthorizedException, UseFilters, UseGuards } from '@nestjs/common';
import { CreateUserDto } from '../user/create-user.dto.js';
import { AuthGuard } from '../auth/auth.guard.js';
//import {HttpExceptionFilter} from "../common/filter/http-exception/http-exception.filter.js";

@Controller('product')

export class ProductController {

//built in exception's list
//http exception,bad request exception,unauthorized exception,not found exception,forbidden exception,internal server error exception
@Get('admin')
//custom exception method or controller wise
// @UseFilters(HttpExceptionFilter)
getTest(): string {
    throw new HttpException('You donot have admin access', HttpStatus.FORBIDDEN);
}


@Get('profile')
getProfile():string{
    const isAuth=false;
    if (!isAuth) {
    throw new UnauthorizedException("Please login to access this resource");
}
return "Profile data";
}

@Get('plan')
getPlan():string{
    throw new NotFoundException("Page not found");
}

@Post('create')
createProduct(@Body() body: CreateUserDto) {
    const exsitingProduct=true;
    if (exsitingProduct) {
        throw new HttpException('Product already exists', HttpStatus.CONFLICT);
    }
    return {
        success: true,
        message: 'Product created successfully',
        data: body
    };
}

@Get('server-error')
getServerError():string{
    throw new InternalServerErrorException("something went wrong");
}

@Get('admincontrol')
@UseGuards(AuthGuard)
getAdmin(){
    return {
        message:"welcome to admin control"
    }
}

}
