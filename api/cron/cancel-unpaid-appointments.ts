import type { IncomingMessage, ServerResponse } from "node:http";
import { AppointmentService } from "../../src/app/module/appointment/appointment.service";

const sendJson = (
    res: ServerResponse,
    statusCode: number,
    body: Record<string, unknown>
) => {
    res.statusCode = statusCode;
    res.setHeader("Content-Type", "application/json");
    res.end(JSON.stringify(body));
};

export default async function handler(req: IncomingMessage, res: ServerResponse) {
    if (req.method !== "GET") {
        return sendJson(res, 405, {
            success: false,
            message: "Method not allowed",
        });
    }

    const authHeader = Array.isArray(req.headers.authorization)
        ? req.headers.authorization[0]
        : req.headers.authorization;

    if (!process.env.CRON_SECRET || authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
        return sendJson(res, 401, {
            success: false,
            message: "Unauthorized",
        });
    }

    try {
        await AppointmentService.cancelUnpaidAppointments();

        return sendJson(res, 200, {
            success: true,
            message: "Unpaid appointments cancellation job completed",
        });
    } catch (error) {
        console.error("Failed to cancel unpaid appointments:", error);

        return sendJson(res, 500, {
            success: false,
            message: "Failed to cancel unpaid appointments",
        });
    }
}
