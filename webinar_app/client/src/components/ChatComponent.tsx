import { useEffect, useState } from "react";
import Picker from "@emoji-mart/react";
import data from "@emoji-mart/data";

type Props = {
    socket: any;
    inqId: string;
    boidSoid: string;
    messages: any[];
    setMessages: React.Dispatch<React.SetStateAction<any[]>>;
    adminid: string;
};

export default function ChatBox({ socket, inqId, boidSoid, messages, setMessages, adminid }: Props) {
    const [message, setMessage] = useState("");
    const [showPicker, setShowPicker] = useState(false);
    const [selectedEmojiIds, setSelectedEmojiIds] = useState<number[]>([]);
    const [selectedEmojiNames, setSelectedEmojiNames] = useState<string[]>([]);
    const [replyTarget, setReplyTarget] = useState<any>(null); // ✅ store which message admin is replying to

    useEffect(() => {
        if (!socket) return;

        socket.emit("requestHistory", { inq_id: inqId, boid_soid: boidSoid, admin_id: adminid });

        socket.on("chatHistory", (history: any[]) => {
            const formatted = history.map((msg: any) => ({
                ...msg,
                participants_chat_and_comments_id: msg.participants_chat_and_comments_id,
                displayText:
                    (msg.chat_and_comments_from_participant || "") +
                    (msg.emoji_id
                        ? " " +
                        msg.emoji_id
                            .split(",")
                            .map((id: string) => mapEmojiIdToUnicode(id.trim()))
                            .join(" ")
                        : ""),
                replies: msg.replies || [], // ✅ support nested replies
            }));
            setMessages(formatted);
        });

        socket.on("newMessage", (data: any) => {
            const formatted = {
                ...data,
                displayText:
                    (data.chat_and_comments_from_participant || "") +
                    (data.emoji_id ? " " + mapEmojiIdToUnicode(data.emoji_id) : ""),
                replies: [],
            };
            setMessages((prev) => [...prev, formatted]);
        });

        socket.on("deleteMessage", (data: any) => {
            setMessages((prev: any) =>
                prev.filter((m: any) => m.participants_chat_and_comments_id !== data.id)
            );
        });

        socket.on("replyMessage", (reply: any) => {
            setMessages((prev) =>
                prev.map((msg) => {
                    if (msg.participants_chat_and_comments_id === reply.participants_chat_and_comments_id) {
                        return {
                            ...msg,
                            replies: [...(msg.replies || []), reply],
                        };
                    }
                    return msg;
                })
            );
        });

        return () => {
            socket.off("chatHistory");
            socket.off("newMessage");
            socket.off("deleteMessage");
            socket.off("replyMessage");
        };
    }, [socket, inqId, boidSoid]);

    const mapEmojiIdToUnicode = (emojiId: string) => {
        try {
            // @ts-ignore
            return data.emojis[emojiId]?.native || "";
        } catch {
            return "";
        }
    };

    const sendMessageOrEmoji = () => {
        if (!message.trim() && !selectedEmojiIds.length) return;

        if (replyTarget) {
            // ✅ sending as reply
            socket.emit("replyMessage", {
                participants_chat_and_comments_id: replyTarget.participants_chat_and_comments_id,
                admin_id: adminid,
                comment_type_id: 1,
                our_reply_to_chat_and_comments_from_participant: message,
                auto_date_time_of_our_reply: new Date(),
            });
            setReplyTarget(null); // clear after reply
        } else {
            // normal message
            socket.emit("sendMessage", {
                inq_id: inqId,
                boid_soid: boidSoid,
                message: message || undefined,
                emoji_ids: selectedEmojiIds.length ? selectedEmojiIds : undefined,
                emoji_names: selectedEmojiNames.length ? selectedEmojiNames : undefined,
            });
        }

        setMessage("");
        setSelectedEmojiIds([]);
        setSelectedEmojiNames([]);
        setShowPicker(false);
    };

    const addEmoji = (emoji: any) => {
        const numericId = parseInt(emoji.unified, 16);
        const emojiName =
            emoji.shortcodes?.replace(/:/g, "") || emoji.id || emoji.name || emoji.native || "";

        setSelectedEmojiIds((prev) => [...prev, numericId]);
        setSelectedEmojiNames((prev) => [...prev, emojiName]);
        setMessage((prev) => prev + emoji.native);
    };

    const handleDelete = (id: any) => {
        socket.emit("deleteMessage", {
            participants_chat_and_comments_id: id,
            admin_id: adminid,
        });
    };

    const handleReply = (msg: any) => {
        setReplyTarget(msg); // ✅ just set reply target
    };

    return (
        <div className="flex flex-col h-full relative">
            {/* CHAT MESSAGES */}
            <div className="flex-1 overflow-y-auto border p-2 mb-2 rounded bg-white">
                {messages.map((msg: any, idx) => (
                    <div key={idx} className="my-2 bg-gray-50 p-2 rounded">
                        <div className="flex justify-between items-center">
                            <p className="text-sm">{msg.displayText}</p>

                            {adminid && (
                                <div className="flex gap-2">
                                    <button
                                        className="text-blue-500 text-xs"
                                        onClick={() => handleReply(msg)}
                                    >
                                        Reply
                                    </button>
                                    <button
                                        className="text-red-500 text-xs"
                                        onClick={() =>
                                            handleDelete(msg.participants_chat_and_comments_id)
                                        }
                                    >
                                        Delete
                                    </button>
                                </div>
                            )}
                        </div>

                        {/* ✅ show admin replies below message */}
                        {msg.replies &&
                            msg.replies.map((reply: any, rIdx: number) => (
                                <div
                                    key={rIdx}
                                    className="ml-4 mt-1 text-sm text-right bg-blue-100 p-2 rounded-lg w-fit ml-auto"
                                >
                                    {reply.our_reply_to_chat_and_comments_from_participant}
                                </div>
                            ))}
                    </div>
                ))}
            </div>

            {/* ✅ SHOW REPLY TARGET */}
            {replyTarget && (
                <div className="bg-blue-50 p-1 text-xs text-gray-600 flex justify-between items-center">
                    Replying to: {replyTarget.displayText}
                    <button
                        className="text-red-400 text-xs ml-2"
                        onClick={() => setReplyTarget(null)}
                    >
                        Cancel
                    </button>
                </div>
            )}

            {/* MESSAGE INPUT */}
            <div className="flex items-center relative">
                <input
                    type="text"
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder={replyTarget ? "Type your reply..." : "Type your message..."}
                    className="border rounded-l px-2 py-1 flex-grow"
                />

                <button
                    type="button"
                    onClick={() => setShowPicker((prev) => !prev)}
                    className="px-3 py-1 border-y border-gray-300 bg-gray-100 hover:bg-gray-200"
                >
                    😊
                </button>

                <button
                    onClick={sendMessageOrEmoji}
                    className="bg-blue-500 text-white px-4 py-1 rounded-r hover:bg-blue-600"
                >
                    Send
                </button>

                {showPicker && (
                    <div className="fixed bottom-20 right-10 z-50">
                        <Picker
                            data={data}
                            onEmojiSelect={addEmoji}
                            theme="light"
                            previewPosition="none"
                            skinTonePosition="none"
                            emojiSize={20}
                            perLine={8}
                        />
                    </div>
                )}
            </div>
        </div>
    );
}
