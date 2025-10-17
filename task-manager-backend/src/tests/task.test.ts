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

  describe("GET /api/tasks", () => {
    it("should retrieve all tasks", async () => {
      const response = await request(app).get("/api/tasks").expect(200);

      expect(Array.isArray(response.body)).toBe(true);
      expect(response.body.length).toBeGreaterThan(0);
    });
  });

  describe("GET /api/tasks/:id", () => {
    it("should retrieve a task by ID", async () => {
      const response = await request(app)
        .get(`/api/tasks/${createdTaskId}`)
        .expect(200);

      expect(response.body.id).toBe(createdTaskId);
      expect(response.body).toHaveProperty("title");
      expect(response.body).toHaveProperty("status");
    });

    it("should return 404 for non-existent task", async () => {
      const fakeId = "00000000-0000-0000-0000-000000000000";

      const response = await request(app)
        .get(`/api/tasks/${fakeId}`)
        .expect(404);

      expect(response.body.error).toBe("Not Found");
    });
  });

  describe("PUT /api/tasks/:id", () => {
    it("should update task status", async () => {
      const updateData = {
        status: "IN_PROGRESS",
      };

      const response = await request(app)
        .put(`/api/tasks/${createdTaskId}`)
        .send(updateData)
        .expect(200);

      expect(response.body.status).toBe("IN_PROGRESS");
    });

    it("should update multiple fields", async () => {
      const updateData = {
        title: "Updated Task Title",
        description: "Updated description",
        status: "COMPLETED",
      };

      const response = await request(app)
        .put(`/api/tasks/${createdTaskId}`)
        .send(updateData)
        .expect(200);

      expect(response.body.title).toBe(updateData.title);
      expect(response.body.description).toBe(updateData.description);
      expect(response.body.status).toBe(updateData.status);
    });

    it("should return 404 for non-existent task", async () => {
      const fakeId = "00000000-0000-0000-0000-000000000000";

      const response = await request(app)
        .put(`/api/tasks/${fakeId}`)
        .send({ status: "COMPLETED" })
        .expect(404);

      expect(response.body.error).toBe("Not Found");
    });

    it("should return 400 if no fields provided", async () => {
      const response = await request(app)
        .put(`/api/tasks/${createdTaskId}`)
        .send({})
        .expect(400);

      expect(response.body.error).toBe("Validation Error");
    });
  });

  describe("DELETE /api/tasks/:id", () => {
    it("should delete a task", async () => {
      await request(app).delete(`/api/tasks/${createdTaskId}`).expect(204);

      await request(app).get(`/api/tasks/${createdTaskId}`).expect(404);
    });

    it("should return 404 for non-existent task", async () => {
      const fakeId = "00000000-0000-0000-0000-000000000000";

      const response = await request(app)
        .delete(`/api/tasks/${fakeId}`)
        .expect(404);

      expect(response.body.error).toBe("Not Found");
    });
  });

  describe("Error Handling", () => {
    it("should return 404 for invalid routes", async () => {
      const response = await request(app).get("/api/invalid-route").expect(404);

      expect(response.body.error).toBe("Not Found");
    });
  });
});
