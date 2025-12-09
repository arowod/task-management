import { Request, Response, NextFunction } from "express";
import { PrismaClient } from "@prisma/client";
import { validateCreateTask } from "../validators/taskValidator";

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