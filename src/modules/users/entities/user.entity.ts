import { Entity, Column } from "typeorm";

import { BaseEntity } from "@/database/abstract/baseEntity";

@Entity()
export class Users extends BaseEntity {
  @Column({ length: 50, unique: true })
  userName: string;

  @Column()
  firstName: string;

  @Column()
  lastName: string;

  @Column({ unique: true })
  email: string;

  @Column()
  password: string;
}
