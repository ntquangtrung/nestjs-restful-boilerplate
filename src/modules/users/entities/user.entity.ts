import { Entity, Column } from "typeorm";

import { BaseEntity } from "@/database/abstract/baseEntity";
import { UserRole } from "@/modules/users/entities/interface";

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

  @Column({ type: "boolean", default: false })
  isSuperAdmin: boolean;

  @Column({ type: "enum", enum: UserRole, default: UserRole.USER })
  role: UserRole;
}
