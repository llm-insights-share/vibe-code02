import type { Response } from "express";

export function sendProblem(res: Response, status: number, title: string, detail: string): void {
  res
    .status(status)
    .type("application/problem+json")
    .json({
      type: `https://api.example.com/problems/${status}`,
      title,
      status,
      detail
    });
}
