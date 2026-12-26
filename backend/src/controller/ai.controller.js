import { getMyTasks } from "./task.controller.js";
import ai from "../services/ai.service.js";
import pool from "../config/mysql.js";// your mysql2 promise pool
import aiHistoryModel from "../model/aihistory.model.js";

const HOURLY_REQ_LIMIT = 5;
const WINDOW_SECONDS = 3600;
const AI_TIMEOUT_MS = 20_000;

function withTimeout(promise, ms) {
    let timerId;
    const timeoutPromise = new Promise((_, reject) => {
        timerId = setTimeout(() => {
            const err = new Error("AI request timed out");
            err.code = "AI_TIMEOUT";
            reject(err);
        }, ms);
    });

    return Promise.race([promise, timeoutPromise]).finally(() => {
        clearTimeout(timerId);
    });
}

async function consumeAiQuota(userId) {
    const conn = await pool.getConnection();
    try {
        await conn.beginTransaction();

        // Reset expired 1-hour window lazily
        await conn.query(
            `UPDATE users
             SET available_req = ?,
                 req_window_start = UTC_TIMESTAMP()
             WHERE id = ?
               AND TIMESTAMPDIFF(SECOND, req_window_start, UTC_TIMESTAMP()) >= ?`,
            [HOURLY_REQ_LIMIT, userId, WINDOW_SECONDS]
        );

        // Atomically consume 1 request
        const [result] = await conn.query(
            `UPDATE users
             SET available_req = available_req - 1
             WHERE id = ?
               AND available_req > 0`,
            [userId]
        );

        if (result.affectedRows === 0) {
            const [rows] = await conn.query(
                `SELECT req_window_start FROM users WHERE id = ?`,
                [userId]
            );
            await conn.commit();

            const windowStartMs = rows[0]?.req_window_start
                ? new Date(`${rows[0].req_window_start}Z`).getTime()
                : Date.now();
            const retryAfterSec = Math.max(
                1,
                Math.ceil((windowStartMs + WINDOW_SECONDS * 1000 - Date.now()) / 1000)
            );

            return { allowed: false, retryAfterSec };
        }

        const [updated] = await conn.query(
            `SELECT available_req FROM users WHERE id = ?`,
            [userId]
        );

        await conn.commit();
        return { allowed: true, remaining: updated[0].available_req };
    } catch (err) {
        await conn.rollback();
        throw err;
    } finally {
        conn.release();
    }
}

async function refundAiQuota(userId) {
    await pool.query(
        `UPDATE users
         SET available_req = LEAST(?, available_req + 1)
         WHERE id = ?`,
        [HOURLY_REQ_LIMIT, userId]
    );
}

async function aiPrompt(req, res) {
    let quotaConsumed = false;

    try {
        const prompt = typeof req.body?.prompt === "string" ? req.body.prompt.trim() : "";
        if (!prompt) {
            return res.status(400).json({ message: "Prompt is required" });
        }

        const tasks = await getMyTasks(req.userId);
        if (!Array.isArray(tasks) || tasks.length === 0) {
            return res.status(404).json({ message: "Tasks Not Found" });
        }

        const quota = await consumeAiQuota(req.userId);
        if (!quota.allowed) {
            res.set("Retry-After", String(quota.retryAfterSec));
            return res.status(429).json({
                message: "Hourly AI limit (3 requests) reached.",
                retryAfterSec: quota.retryAfterSec,
            });
        }
        quotaConsumed = true;

        const topTasks = tasks.slice(0, 3);
        const tasksContext = topTasks
            .map((item, idx) => `Task ${idx + 1}: ${item.description}`)
            .join("\n");

            const interaction = await withTimeout(
                ai.interactions.create({
                    model: "gemini-3.5-flash-lite",
                    system_instruction:
                        "You are a intelligent task assistant. Based on the tasks user will ask question, "+
                        "so answer clearly with reason.Keep your response strictly under 100 words."+
                        "Provide output only in text format."+
                        "Don't answer the mallicious and sensitive tasks, avoid by justifying it.",

                    input: `Top 3 tasks:\n${tasksContext}\n\nQuestion: ${prompt}`,
                }),
                AI_TIMEOUT_MS
            );

        const reply = interaction.output_text ?? "";
        await aiHistoryModel.create({
            userId: req.userId,
            prompt,
            reply,
        });

        return res.status(200).json({
            reply,
            remainingRequests: quota.remaining,
        });
    } catch (err) {
        if (quotaConsumed) {
            try {
                await refundAiQuota(req.userId);
            } catch (refundErr) {
                console.error("Failed to refund AI quota:", refundErr?.message || refundErr);
            }
        }

        if (err?.code === "AI_TIMEOUT") {
            return res.status(504).json({
                message: "AI took too long to respond. Please try again.",
            });
        }

        const status = err?.status === 429 ? 429 : 500;
        console.error("AI controller error:", err?.message || err);

        return res.status(status).json({
            message:
                status === 429
                    ? "AI rate limit reached. Please try again shortly."
                    : "Server side error in ai",
        });
    }
}

export async function getAiHistory(req, res) {
    try {
        const history = await aiHistoryModel.find({
            userId: req.userId,
        }).sort({ createdAt: -1 });

        return res.status(200).json({
            message: "AI history fetched successfully",
            history,
        });
    } catch (err) {
        console.error("Failed to fetch AI history:", err?.message || err);
        return res.status(500).json({
            message: "Error on fetching AI history",
        });
    }
}

export default aiPrompt;
