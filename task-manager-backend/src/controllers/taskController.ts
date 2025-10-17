import { Request, Response, NextFunction } from "express";
import { PrismaClient } from "@prisma/client";
import {
  validateCreateTask,
  validateUpdateTask,
  ValidationError,
} from "../validators/taskValidator";

const prisma = new PrismaClient();

export const createTask = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const validatedData = validateCreateTask(req.body);

    const task = await prisma.task.create({
      data: validatedData,
    });

    res.status(201).json(task);
  } catch (error) {
    next(error);
  }
};

export const getAllTasks = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const tasks = await prisma.task.findMany({
      orderBy: {
        dueDate: "asc",
      },
    });

    res.status(200).json(tasks);
  } catch (error) {
    next(error);
  }
};

export const getTaskById = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { id } = req.params;

    const task = await prisma.task.findUnique({
      where: { id },
    });

    if (!task) {
      return res.status(404).json({
        error: "Not Found",
        message: `Task with ID ${id} not found`,
      });
    }

    res.status(200).json(task);
  } catch (error) {
    next(error);
  }
};

export const updateTask = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { id } = req.params;
    const validatedData = validateUpdateTask(req.body);

    const existingTask = await prisma.task.findUnique({
      where: { id },
    });

    if (!existingTask) {
      return res.status(404).json({
        error: "Not Found",
        message: `Task with ID ${id} not found`,
      });
    }

    const updatedTask = await prisma.task.update({
      where: { id },
      data: validatedData,
    });

    res.status(200).json(updatedTask);
  } catch (error) {
    next(error);
  }
};

export const deleteTask = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { id } = req.params;

    const existingTask = await prisma.task.findUnique({
      where: { id },
    });

    if (!existingTask) {
      return res.status(404).json({
        error: "Not Found",
        message: `Task with ID ${id} not found`,
      });
    }

    await prisma.task.delete({
      where: { id },
    });

    res.status(204).send();
  } catch (error) {
    next(error);
  }
};
