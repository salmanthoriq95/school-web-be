import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Param,
  Body,
  ParseIntPipe,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { UsersService } from '../services/users.service';
import { CreateUserDto } from '../dtos/create-user.dto';
import { UpdateUserDto } from '../dtos/update-user.dto';

@ApiTags('Users')
@ApiBearerAuth()
@Controller('users')
export class UsersController {
  constructor(private usersService: UsersService) {}

  @Post()
  @ApiOperation({ summary: 'Create new administrator' })
  async create(@Body() dto: CreateUserDto) {
    const result = await this.usersService.create(dto);
    return {
      message: 'Administrator created successfully',
      data: result,
    };
  }

  @Get()
  @ApiOperation({ summary: 'Get all administrators' })
  async findAll() {
    const result = await this.usersService.findAll();
    return {
      message: 'Successfully retrieved all administrators',
      data: result,
    };
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get administrator by ID' })
  async findOne(@Param('id', ParseIntPipe) id: number) {
    const result = await this.usersService.findOne(id);
    return {
      message: 'Successfully retrieved administrator',
      data: result,
    };
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update administrator' })
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateUserDto,
  ) {
    const result = await this.usersService.update(id, dto);
    return {
      message: 'Administrator updated successfully',
      data: result,
    };
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete administrator' })
  async delete(@Param('id', ParseIntPipe) id: number) {
    const result = await this.usersService.delete(id);
    return {
      message: result.message,
      data: null,
    };
  }
}
