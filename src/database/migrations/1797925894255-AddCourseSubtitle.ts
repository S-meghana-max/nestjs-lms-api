import { MigrationInterface, QueryRunner } from "typeorm";

export class AddCourseSubtitle1797925894255 implements MigrationInterface {
    name = 'AddCourseSubtitle1797925894255'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "courses" ADD "subtitle" character varying`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "courses" DROP COLUMN "subtitle"`);
    }

}
