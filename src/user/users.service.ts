
import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateUserDto } from './create-user.dto.js';
import { ReplaceUserDto, UpdateUserDto } from './update-user.dto.js';

export interface UserRecord {
    id: number;
    name: string;
    email: string;
    age: number;
    city?: string;
}

@Injectable()
export class UsersService {

    private userData: UserRecord[] = [];

    getUsers(): Array<string> {
        return ['Meghana', 'Asha', 'Reyan'];
    }

    getGreeting(): string {
        return "Hello Greetings";
    }

    getUserByID(id: string, orderid: string): string {
        return `User ID: ${id}, Order ID: ${orderid}`;
    }

    getPage(page: number, limit: number): string {
        return `Page Number: ${page}, Limit: ${limit}`;
    }

    // CREATE USER
    getNewUser(body: CreateUserDto) {
        this.userData.push(body);

        return {
            success: true,
            message: 'User created successfully',
            data: this.userData
        };
    }

    // READ ALL USERS
    readUsers() {
        return {
            success: true,
            message: 'Users fetched successfully',
            data: this.userData
        };
    }

    // READ USER BY ID
    getUserDetailById(id: number) {
        const user = this.userData.find(
            user => user.id === id
        );

        if (!user) {
            throw new NotFoundException(
                `User with ID ${id} not found`
            );
        }

        return user;
    }

    // UPDATE USER
    updateUser(id: number, body: UpdateUserDto) {

        const userIndex = this.userData.findIndex(
            user => user.id === id
        );

        if (userIndex === -1) {
            throw new NotFoundException(
                `User with ID ${id} not found`
            );
        }

        this.userData[userIndex] = {
            ...this.userData[userIndex],
            ...body,
            id: id
        };

        return {
            success: true,
            message: 'User updated successfully',
            data: this.userData[userIndex]
        };
    }


//PUT USER
replaceUser(id: number, body: ReplaceUserDto) {

    const userIndex = this.userData.findIndex(
        user => user.id === id
    );

    if (userIndex === -1) {
        throw new NotFoundException(
            `User with ID ${id} not found`
        );
    }

    // Replace complete user object
    this.userData[userIndex] = {
        id: id,
        name: body.name,
        email: body.email,
        city: body.city,
        age: body.age
    };

    return {
        success: true,
        message: 'User replaced successfully',
        data: this.userData[userIndex]
    };
}

//Delete User
deleteUser(id:number){
    const userIndex=this.userData.findIndex(
        user=>user.id===id
    );
    if(userIndex===-1){
        throw new NotFoundException(
            `User with ID ${id} not found`
        );
    }
    this.userData.splice(userIndex,1);

    return {
        success:true,
        message:'User deleted successfully',
        data:this.userData
    };
}

}
