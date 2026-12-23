import { Column, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn, RelationId } from "typeorm";
import type { Relation } from "typeorm";
import { Category } from "../categories/categories-entity.js";


@Entity('courses')
export class Course{
    @PrimaryGeneratedColumn()
     id!: number;
     @Column()
     title!: string;
     @Column()
     description!: string;
       @Column({ type: 'varchar', nullable: true })
subtitle?: string | null;
     @Column()
     duration!: number;
   
     @ManyToOne(
    () => Category,
    (category) => category.courses,
    { nullable: false, onDelete: 'RESTRICT' },
  )
  @JoinColumn({ name: 'categoryId' })
  category!: Relation<Category>;

  @RelationId((course: Course) => course.category)
  categoryId!: number;
}
