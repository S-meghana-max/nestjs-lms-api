import { Column, Entity, OneToMany, PrimaryGeneratedColumn } from "typeorm";
import type { Relation } from "typeorm";
import { Course } from "../courses/course.entity.js";

@Entity('categorys')
export class Category {
    @PrimaryGeneratedColumn()
    id: number;
    @Column()
    name: string;
    @Column()
    description: string;
    @OneToMany(() => Course, (course) => course.category)
    courses!: Relation<Course[]>;
}
