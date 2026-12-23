
import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateUserDto } from './create-user.dto.js';
import { ReplaceUserDto, UpdateUserDto } from './update-user.dto.js';
import { InjectRepository } from '@nestjs/typeorm';
import { User } from './user.entity.js';
import { DataSource, Repository } from 'typeorm';
import { Course } from '../courses/course.entity.js';

export interface UserRecord {
    id: number;
    name: string;
    email: string;
    age: number;
    city?: string;
}

@Injectable()
export class UsersService {
    constructor(
        @InjectRepository(User)
        private readonly userRepository: Repository<User>,
        private readonly dataSource: DataSource,
    ) { }

    private userData: UserRecord[] = [];
    //Get All Users
    async getUsers() {
        const users = await this.userRepository.find();
        return {
            success: true,
            data: users
        }
    }

    getPage(page: number, limit: number): string {
        return `Page Number: ${page}, Limit: ${limit}`;
    }

    // CREATE USER
    async getNewUser(body: CreateUserDto) {
        const newUser = this.userRepository.create(body);

        const savedUser = await this.userRepository.save(newUser);

        return {
            success: true,
            message: 'User created successfully',
            data: savedUser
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
    async getUserDetailById(id: number) {
        const user = await this.userRepository.findOneBy({ id });
        if (!user) {
            throw new NotFoundException(
                `User with ID ${id} not found`
            );
        }

        return user;
    }

    // UPDATE USER
    // updateUser(id: number, body: UpdateUserDto) {

    //     const userIndex = this.userData.findIndex(
    //         user => user.id === id
    //     );

    //     if (userIndex === -1) {
    //         throw new NotFoundException(
    //             `User with ID ${id} not found`
    //         );
    //     }

    //     this.userData[userIndex] = {
    //         ...this.userData[userIndex],
    //         ...body,
    //         id: id
    //     };

    //     return {
    //         success: true,
    //         message: 'User updated successfully',
    //         data: this.userData[userIndex]
    //     };
    // }

    async updateUser(id: number, body: UpdateUserDto) {

        const user = await this.userRepository.findOneBy({ id });

        if (!user) {
            throw new NotFoundException(
                `User with ID ${id} not found`
            );
        }

        Object.assign(user, body);

        const updatedUser = await this.userRepository.save(user);

        return {
            success: true,
            message: 'User updated successfully',
            data: updatedUser
        };
    }

    async updateUserAndCourse(
        userId: number,
        newName: string,
        courseId: number,
        newTitle: string,
    ) {
        return this.dataSource.transaction(async (manager) => {
            const userResult = await manager.update(
                User,
                { id: userId },
                { name: newName },
            );

            if (userResult.affected === 0) {
                throw new NotFoundException(
                    `User with ID ${userId} not found`,
                );
            }

            const courseResult = await manager.update(
                Course,
                { id: courseId },
                { title: newTitle },
            );

            if (courseResult.affected === 0) {
                throw new NotFoundException(
                    `Course with ID ${courseId} not found`,
                );
            }

            return {
                success: true,
                message: 'User and course updated successfully',
            };
        });
    }

    //PUT USER
    async replaceUser(id: number, body: ReplaceUserDto) {

        const existingUser = await this.userRepository.findOneBy({ id });

        if (!existingUser) {
            throw new NotFoundException(
                `User with ID ${id} not found`
            );
        }

        existingUser.name = body.name;
        existingUser.email = body.email;
        existingUser.age = body.age;
        existingUser.city = body.city ?? existingUser.city;

        const savedUser = await this.userRepository.save(existingUser);

        return {
            success: true,
            message: 'User replaced successfully',
            data: savedUser
        };
    }


    //Delete User
    // deleteUser(id:number){
    //     const userIndex=this.userData.findIndex(
    //         user=>user.id===id
    //     );
    //     if(userIndex===-1){
    //         throw new NotFoundException(
    //             `User with ID ${id} not found`
    //         );
    //     }
    //     this.userData.splice(userIndex,1);

    //     return {
    //         success:true,
    //         message:'User deleted successfully',
    //         data:this.userData
    //     };
    // }
    async deleteUser(id: number) {

        const user = await this.userRepository.findOneBy({ id });

        if (!user) {
            throw new NotFoundException(
                `User with ID ${id} not found`
            );
        }

        await this.userRepository.remove(user);

        return {
            success: true,
            message: 'User deleted successfully',
            data: user
        };
    }
}
