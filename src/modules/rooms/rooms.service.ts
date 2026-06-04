import { ConflictException, Injectable } from '@nestjs/common';
import { PrismaService } from 'src/core/database/prisma.service';
import { CreateRoomDto } from './dto/create.dto';
import { Status } from '@prisma/client';

@Injectable()
export class RoomsService {
    constructor(private prisma : PrismaService){}

    async getAllRooms(){
        const rooms = await this.prisma.room.findMany()

        return {
            success : true,
            data:rooms
        }
    }

    async createRoom(payload : CreateRoomDto){

        const existRoom = await this.prisma.room.findUnique({
            where:{name:payload.name}
        })

        if(existRoom) {
            throw new ConflictException("Room already exists")
        }

        await this.prisma.room.create({
            data:payload
        })

        return {
            success : true,
            message : "Room created"
        }
    }

    async updateRoom(id: number, payload: CreateRoomDto) {
        const existRoom = await this.prisma.room.findUnique({
            where: { id }
        });

        if (!existRoom) {
            throw new ConflictException("Room not found");
        }

        const dataToUpdate: any = { name: payload.name };
        if (payload.capacity !== undefined) {
            dataToUpdate.capacity = payload.capacity;
        }

        await this.prisma.room.update({
            where: { id },
            data: dataToUpdate
        });

        return {
            success: true,
            message: "Room updated"
        };
    }

    async deleteRoom(id: number) {
        const existRoom = await this.prisma.room.findUnique({
            where: { id }
        });

        if (!existRoom) {
            throw new ConflictException("Room not found");
        }

        try {
            await this.prisma.room.delete({
                where: { id }
            });

            return {
                success: true,
                message: "Room deleted"
            };
        } catch (error: any) {
            if (error.code === 'P2003') {
                throw new ConflictException("Ushbu xonaga bog'langan guruhlar mavjud. Avval ularni o'chiring yoki boshqa xonaga o'tkazing.");
            }
            throw error;
        }
    }
}
