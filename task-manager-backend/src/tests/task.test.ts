import request from "supertest";
import app from "../app";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

describe("Task API", () => {
  let createdTaskId: string;

  beforeAll(async () => {
    await prisma.task.deleteMany({});
  });

  afterAll(async () => {
    await prisma.task.deleteMany({});
    await prisma.$disconnect();
  });

  describe("POST /api/tasks", () => {
    it("should create a new task with all fields", async () => {
      const newTask = {
        title: "Test Task",
        description: "This is a test task",
        status: "PENDING",
        dueDate: new Date("2025-12-31").toISOString(),
      };

      const response = await request(app)
        .post("/api/tasks")
        .send(newTask)
        .expect(201);

      expect(response.body).toHaveProperty("id");
      expect(response.body.title).toBe(newTask.title);
      expect(response.body.description).toBe(newTask.description);
      expect(response.body.status).toBe(newTask.status);

      createdTaskId = response.body.id;
    });

    it("should create a task without optional description", async () => {
      const newTask = {
        title: "Task Without Description",
        status: "PENDING",
        dueDate: new Date("2025-12-31").toISOString(),
      };

      const response = await request(app)
        .post("/api/tasks")
        .send(newTask)
        .expect(201);

      expect(response.body).toHaveProperty("id");
      expect(response.body.description).toBeNull();
    });

    it("should return 400 if title is missing", async () => {
      const newTask = {
        description: "Task without title",
        dueDate: new Date("2025-12-31").toISOString(),
      };

      const response = await request(app)
        .post("/api/tasks")
        .send(newTask)
        .expect(400);

      expect(response.body.error).toBe("Validation Error");
    });

    it("should return 400 if dueDate is invalid", async () => {
      const newTask = {
        title: "Test Task",
        dueDate: "invalid-date",
      };

      const response = await request(app)
        .post("/api/tasks")
        .send(newTask)
        .expect(400);

      expect(response.body.error).toBe("Validation Error");
    });

    it("should return 400 if status is invalid", async () => {
      const newTask = {
        title: "Test Task",
        status: "INVALID_STATUS",
        dueDate: new Date("2025-12-31").toISOString(),
      };

      const response = await request(app)
        .post("/api/tasks")
        .send(newTask)
        .expect(400);

      expect(response.body.error).toBe("Validation Error");
    });
  });


  describe("Error Handling", () => {
    it("should return 404 for invalid routes", async () => {
      const response = await request(app).get("/api/invalid-route").expect(404);

      expect(response.body.error).toBe("Not Found");
    });
  });
});
