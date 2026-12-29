
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
    X,
    Send,
    User,
    Headset,
    ShieldCheck,
    ChevronDown,
    LoaderCircle,
    Trash2,
} from "lucide-react";

const API_URL =
    import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const CHAT_STORAGE_KEY = "securecam_chat_history";
const MAX_CHAT_MESSAGES = 50;

const WELCOME_MESSAGE = {
    role: "assistant",
    text: "Hello! Welcome to SecureCam. 👋\n\nHow can we help you today?",
};

const SUGGESTED_QUESTIONS = [
    "Home CCTV installation",
    "CCTV repair service",
    "Get a quotation",
];

export default function Chatbot() {
    const [isOpen, setIsOpen] = useState(false);
    const [message, setMessage] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState("");

    // Restore chat history from localStorage
    const [messages, setMessages] = useState(() => {
        try {
            const savedMessages = localStorage.getItem(
                CHAT_STORAGE_KEY
            );

            if (savedMessages) {
                const parsedMessages = JSON.parse(savedMessages);

                if (
                    Array.isArray(parsedMessages) &&
                    parsedMessages.every(
                        (msg) =>
                            msg &&
                            ["user", "assistant"].includes(msg.role) &&
                            typeof msg.text === "string"
                    )
                ) {
                    return [
                        WELCOME_MESSAGE,
                        ...parsedMessages
                            .filter(
                                (msg) =>
                                    msg.role !== "assistant" ||
                                    msg.text.trim()
                            )
                            .slice(-MAX_CHAT_MESSAGES),
                    ];
                }
            }
        } catch (error) {
            console.error(
                "Unable to restore chat history:",
                error
            );
        }

        return [WELCOME_MESSAGE];
    });

    const messagesEndRef = useRef(null);
    const inputRef = useRef(null);

    // Automatically save completed chat history
    useEffect(() => {
        if (isLoading) return;

        try {
            const chatHistory = messages
                .filter(
                    (msg) =>
                        msg.role === "user" ||
                        (msg.role === "assistant" &&
                            msg.text?.trim())
                )
                .slice(-MAX_CHAT_MESSAGES);

            localStorage.setItem(
                CHAT_STORAGE_KEY,
                JSON.stringify(chatHistory)
            );
        } catch (error) {
            console.error(
                "Unable to save chat history:",
                error
            );
        }
    }, [messages, isLoading]);

    // Scroll to latest message
    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({
            behavior: "smooth",
        });
    }, [messages, isLoading]);

    // Focus input when chatbot opens
    useEffect(() => {
        if (isOpen) {
            setTimeout(() => inputRef.current?.focus(), 200);
        }
    }, [isOpen]);

    // Clear conversation
    const clearChat = () => {
        if (isLoading) return;

        setMessages([WELCOME_MESSAGE]);
        setError("");
        setMessage("");

        localStorage.removeItem(CHAT_STORAGE_KEY);
    };

    // Send message with streaming response
    const sendMessage = async (text = message) => {
        const userMessage = text.trim();

        if (!userMessage || isLoading) return;

        setError("");
        setMessage("");

        setMessages((prev) => [
            ...prev,
            { role: "user", text: userMessage },
            { role: "assistant", text: "" },
        ]);

        setIsLoading(true);

        try {
            const response = await fetch(
                `${API_URL}/chatbot/message`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify({
                        message: userMessage,
                    }),
                }
            );

            if (!response.ok) {
                let errorMessage = "Unable to get a response.";

                try {
                    const data = await response.json();
                    errorMessage =
                        data.message || errorMessage;
                } catch {}

                throw new Error(errorMessage);
            }

            if (!response.body) {
                throw new Error(
                    "Streaming is not supported."
                );
            }

            const reader = response.body.getReader();
            const decoder = new TextDecoder();

            let assistantReply = "";

            while (true) {
                const { done, value } = await reader.read();

                if (done) break;

                assistantReply += decoder.decode(value, {
                    stream: true,
                });

                setMessages((prev) => {
                    const updated = [...prev];

                    updated[updated.length - 1] = {
                        role: "assistant",
                        text: assistantReply,
                    };

                    return updated;
                });
            }

            assistantReply += decoder.decode();

            setMessages((prev) => {
                const updated = [...prev];

                updated[updated.length - 1] = {
                    role: "assistant",
                    text: assistantReply,
                };

                return updated;
            });

            if (!assistantReply.trim()) {
                throw new Error(
                    "The AI returned an empty response."
                );
            }
        } catch (err) {
            console.error("Chatbot error:", err);

            setMessages((prev) => {
                const lastMessage = prev[prev.length - 1];

                if (
                    lastMessage?.role === "assistant" &&
                    !lastMessage.text
                ) {
                    return prev.slice(0, -1);
                }

                return prev;
            });

            setError(
                err.message ||
                    "Unable to connect. Please try again."
            );
        } finally {
            setIsLoading(false);
        }
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        sendMessage();
    };

    const handleKeyDown = (e) => {
        if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            sendMessage();
        }
    };

    const lastMessage = messages[messages.length - 1];

    const showTyping =
        isLoading &&
        lastMessage?.role === "assistant" &&
        !lastMessage.text;

    return (
        <>
            {/* Chat Toggle */}
            <motion.button
                type="button"
                onClick={() => setIsOpen((prev) => !prev)}
                whileHover={{ scale: 1.06 }}
                whileTap={{ scale: 0.94 }}
                aria-label="Toggle customer support"
                className="fixed bottom-24 right-6 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-amber-400 text-[#172019] shadow-lg shadow-black/30 hover:bg-amber-300"
            >
                <AnimatePresence mode="wait">
                    {isOpen ? (
                        <motion.span
                            key="close"
                            initial={{ opacity: 0, rotate: -90 }}
                            animate={{ opacity: 1, rotate: 0 }}
                            exit={{ opacity: 0, rotate: 90 }}
                        >
                            <X size={25} />
                        </motion.span>
                    ) : (
                        <motion.span
                            key="support"
                            initial={{ opacity: 0, scale: 0.6 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.6 }}
                        >
                            <Headset size={26} />
                        </motion.span>
                    )}
                </AnimatePresence>
            </motion.button>

            {/* Chat Window */}
            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{
                            opacity: 0,
                            y: 25,
                            scale: 0.96,
                        }}
                        animate={{
                            opacity: 1,
                            y: 0,
                            scale: 1,
                        }}
                        exit={{
                            opacity: 0,
                            y: 20,
                            scale: 0.96,
                        }}
                        transition={{ duration: 0.22 }}
                        className="fixed bottom-44 right-4 z-50 flex h-[min(590px,calc(100dvh-200px))] w-[calc(100vw-32px)] max-w-[390px] flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#f8faf7] shadow-2xl shadow-black/40 sm:right-6"
                    >
                        {/* Header */}
                        <div className="relative bg-[#19271e] px-5 py-5 text-white">
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                    <div className="relative flex h-12 w-12 items-center justify-center rounded-full border border-amber-300/30 bg-[#2b3b2e] text-amber-300">
                                        <Headset size={25} />

                                        <span className="absolute bottom-0 right-0 h-3 w-3 rounded-full border-2 border-[#19271e] bg-green-400" />
                                    </div>

                                    <div>
                                        <h3 className="text-[15px] font-semibold tracking-wide">
                                            SecureCam Support
                                        </h3>

                                        <p className="mt-1 text-[11px] text-gray-300">
                                            We're here to help you
                                        </p>
                                    </div>
                                </div>

                                <div className="flex items-center gap-1">
                                    {/* Clear Chat */}
                                    <button
                                        type="button"
                                        onClick={clearChat}
                                        disabled={isLoading}
                                        title="Clear conversation"
                                        aria-label="Clear conversation"
                                        className="rounded-full p-2 text-gray-300 transition hover:bg-white/10 hover:text-amber-300 disabled:cursor-not-allowed disabled:opacity-40"
                                    >
                                        <Trash2 size={17} />
                                    </button>

                                    {/* Close Chat */}
                                    <button
                                        type="button"
                                        onClick={() => setIsOpen(false)}
                                        className="rounded-full p-2 text-gray-300 transition hover:bg-white/10 hover:text-white"
                                        aria-label="Close chat"
                                    >
                                        <ChevronDown size={21} />
                                    </button>
                                </div>
                            </div>

                            <div className="mt-4 flex items-center gap-2 border-t border-white/10 pt-3">
                                <span className="h-1.5 w-1.5 rounded-full bg-green-400" />

                                <span className="text-[11px] text-gray-300">
                                    Online · Usually replies in a few seconds
                                </span>
                            </div>
                        </div>

                        {/* Conversation */}
                        <div className="flex-1 space-y-5 overflow-y-auto bg-[#f5f7f3] px-4 py-5">
                            <div className="text-center">
                                <span className="rounded-full bg-white px-3 py-1.5 text-[10px] font-medium text-gray-500 shadow-sm">
                                    SECURECAM CUSTOMER SUPPORT
                                </span>
                            </div>

                            {messages.map((msg, index) => (
                                <div
                                    key={index}
                                    className={`flex items-end gap-2 ${
                                        msg.role === "user"
                                            ? "justify-end"
                                            : "justify-start"
                                    }`}
                                >
                                    {msg.role === "assistant" && (
                                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#24382a] text-amber-300">
                                            <User size={16} />
                                        </div>
                                    )}

                                    <div
                                        className={`max-w-[82%] rounded-2xl px-4 py-3 text-[13px] leading-relaxed shadow-sm ${
                                            msg.role === "user"
                                                ? "rounded-br-sm bg-[#d9a83d] text-[#1c251d]"
                                                : "rounded-bl-sm border border-gray-200 bg-white text-gray-800"
                                        }`}
                                    >
                                        <p className="whitespace-pre-wrap break-words">
                                            {msg.text}
                                        </p>
                                    </div>

                                    {msg.role === "user" && (
                                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gray-200 text-gray-600">
                                            <User size={16} />
                                        </div>
                                    )}
                                </div>
                            ))}

                            {/* Typing Indicator */}
                            {showTyping && (
                                <div className="flex items-end gap-2">
                                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#24382a] text-amber-300">
                                        <ShieldCheck size={16} />
                                    </div>

                                    <div className="flex items-center gap-1 rounded-2xl rounded-bl-sm border border-gray-200 bg-white px-4 py-4 shadow-sm">
                                        <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-gray-400 [animation-delay:-0.3s]" />
                                        <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-gray-400 [animation-delay:-0.15s]" />
                                        <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-gray-400" />
                                    </div>
                                </div>
                            )}

                            <div ref={messagesEndRef} />
                        </div>

                        {/* Suggestions */}
                        {messages.length === 1 && (
                            <div className="border-t border-gray-200 bg-white px-4 py-3">
                                <p className="mb-3 text-[11px] font-semibold uppercase tracking-wider text-gray-500">
                                    How can we help?
                                </p>

                                <div className="flex flex-wrap gap-2">
                                    {SUGGESTED_QUESTIONS.map(
                                        (question) => (
                                            <button
                                                key={question}
                                                type="button"
                                                disabled={isLoading}
                                                onClick={() =>
                                                    sendMessage(question)
                                                }
                                                className="rounded-full border border-[#dce5dc] bg-[#f8faf7] px-3 py-2 text-[11px] font-medium text-[#304735] transition hover:border-[#a9bea9] hover:bg-[#edf3eb] disabled:opacity-50"
                                            >
                                                {question}
                                            </button>
                                        )
                                    )}
                                </div>
                            </div>
                        )}

                        {/* Error */}
                        {error && (
                            <div className="border-t border-red-100 bg-red-50 px-4 py-2">
                                <p className="text-xs text-red-600">
                                    {error}
                                </p>
                            </div>
                        )}

                        {/* Input */}
                        <form
                            onSubmit={handleSubmit}
                            className="border-t border-gray-200 bg-white p-3"
                        >
                            <div className="flex items-center gap-2 rounded-xl border border-gray-200 bg-[#f8faf7] px-3 py-2 transition focus-within:border-[#718b73]">
                                <input
                                    ref={inputRef}
                                    type="text"
                                    value={message}
                                    onChange={(e) =>
                                        setMessage(e.target.value)
                                    }
                                    onKeyDown={handleKeyDown}
                                    placeholder="Type your message..."
                                    maxLength={2000}
                                    disabled={isLoading}
                                    className="min-w-0 flex-1 bg-transparent py-2 text-[13px] text-gray-800 outline-none placeholder:text-gray-400 disabled:opacity-50"
                                />

                                <button
                                    type="submit"
                                    disabled={
                                        !message.trim() || isLoading
                                    }
                                    aria-label="Send message"
                                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#24382a] text-amber-300 transition hover:bg-[#304b37] disabled:cursor-not-allowed disabled:opacity-40"
                                >
                                    {isLoading ? (
                                        <LoaderCircle
                                            size={17}
                                            className="animate-spin"
                                        />
                                    ) : (
                                        <Send size={17} />
                                    )}
                                </button>
                            </div>

                            <p className="mt-2 text-center text-[10px] text-gray-400">
                                SecureCam · CCTV Installation & Support
                            </p>
                        </form>
                    </motion.div>
                )}
            </AnimatePresence>
        </>
    );
}
