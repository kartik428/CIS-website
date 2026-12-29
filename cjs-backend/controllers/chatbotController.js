
import gemini from "../config/gemini.js";

const SYSTEM_INSTRUCTION = `
You are the official AI customer support assistant for SecureCam.

BUSINESS:
- SecureCam provides CCTV installation and repair services.
- The business operates in Gwalior, Madhya Pradesh, India.
- Services include home, shop, office and commercial CCTV installation.
- Equipment is sourced according to customer requirements.
- Customers can request quotations through the website.

RULES:
1. Be friendly and professional.
2. Keep answers concise and useful.
3. Never invent prices, warranties or availability.
4. Guide customers to submit an enquiry for quotations.
5. Never claim bookings or payments are completed without verification.
6. Only answer questions related to SecureCam and CCTV.
7. Reply in the customer's language.
`;

const MODEL = "gemini-3.5-flash-lite";
const MAX_ATTEMPTS = 2;

const wait = (ms) =>
    new Promise((resolve) => setTimeout(resolve, ms));

const isRetryableError = (error) => {
    const status = Number(error?.status || error?.code);

    const retryableStatuses = [429, 500, 502, 503, 504];

    const errorMessage = String(
        error?.message || ""
    ).toUpperCase();

    return (
        retryableStatuses.includes(status) ||
        /UNAVAILABLE|RESOURCE_EXHAUSTED|DEADLINE_EXCEEDED|ECONNRESET|ETIMEDOUT/.test(
            errorMessage
        )
    );
};

export const sendChatMessage = async (req, res) => {
    const { message } = req.body || {};

    if (
        typeof message !== "string" ||
        !message.trim()
    ) {
        return res.status(400).json({
            success: false,
            message: "Please enter a message.",
        });
    }

    if (message.length > 2000) {
        return res.status(400).json({
            success: false,
            message: "Message cannot exceed 2000 characters.",
        });
    }

    const startTime = Date.now();

    try {
        console.log("Chatbot request received");

        let iterator;
        let firstChunk;
        let successfulAttempt = 0;

        // Retry temporary errors before sending response headers.
        for (
            let attempt = 1;
            attempt <= MAX_ATTEMPTS;
            attempt++
        ) {
            try {
                console.log(
                    `Gemini attempt ${attempt}/${MAX_ATTEMPTS}`
                );

                const stream =
                    await gemini.models.generateContentStream({
                        model: MODEL,
                        contents: message.trim(),
                        config: {
                            systemInstruction: SYSTEM_INSTRUCTION,
                            temperature: 0.3,
                            maxOutputTokens: 200,
                        },
                    });

                iterator = stream[Symbol.asyncIterator]();

                // Wait for the first chunk before starting HTTP response.
                firstChunk = await iterator.next();

                successfulAttempt = attempt;
                break;

            } catch (error) {
                console.error(
                    `Gemini attempt ${attempt} failed:`,
                    error.message
                );

                const shouldRetry =
                    attempt < MAX_ATTEMPTS &&
                    isRetryableError(error);

                if (!shouldRetry) {
                    throw error;
                }

                // Short delay before retry.
                await wait(1000);
            }
        }

        console.log(
            `Gemini connected successfully on attempt ${successfulAttempt}`
        );

        // Start streaming only after the first chunk is available.
        res.setHeader(
            "Content-Type",
            "text/plain; charset=utf-8"
        );
        res.setHeader(
            "Cache-Control",
            "no-cache, no-transform"
        );
        res.setHeader("Connection", "keep-alive");
        res.setHeader("X-Accel-Buffering", "no");

        if (typeof res.flushHeaders === "function") {
            res.flushHeaders();
        }

        const sendChunk = (chunk) => {
            if (res.destroyed || res.writableEnded) {
                return;
            }

            const text = chunk?.text;

            if (text) {
                res.write(text);
            }
        };

        if (!firstChunk.done) {
            sendChunk(firstChunk.value);
        }

        // Continue streaming the remaining chunks.
        while (true) {
            if (res.destroyed) return;

            const { done, value } = await iterator.next();

            if (done) break;

            sendChunk(value);
        }

        console.log(
            "Chatbot streaming completed:",
            Date.now() - startTime,
            "ms"
        );

        if (!res.writableEnded) {
            res.end();
        }

    } catch (error) {
        console.error("Chatbot error:", error);

        // Headers may already have been sent if generation
        // fails after the first chunk.
        if (res.headersSent) {
            return res.end();
        }

        return res.status(
            isRetryableError(error) ? 503 : 500
        ).json({
            success: false,
            message: "Our AI assistant is temporarily unavailable. Please try again.",
        });
    }
};
