import { useEffect, useState } from "react";
import Picker from "@emoji-mart/react";
import data from "@emoji-mart/data";

type Props = {
    socket: any;
    inqId: string;
    boidSoid: string;
    messages: string[];
    setMessages: React.Dispatch<React.SetStateAction<string[]>>;
    adminid: string;
};

export default function ChatBox({ socket, inqId, boidSoid, messages, setMessages, adminid }: Props) {
    const [message, setMessage] = useState("");
    const [showPicker, setShowPicker] = useState(false);
    const [selectedEmojiIds, setSelectedEmojiIds] = useState<number[]>([]);
    const [selectedEmojiNames, setSelectedEmojiNames] = useState<string[]>([]);


    useEffect(() => {
        if (!socket) return;

        socket.emit("requestHistory", { inq_id: inqId, boid_soid: boidSoid, admin_id: adminid });

        socket.on("chatHistory", (history: any[]) => {
            const chatTexts = history.map((msg: any) => {
                let text = msg.chat_and_comments_from_participant || "";
                if (msg.emoji_id) {
                    const emojiIds = msg.emoji_id.split(",");
                    emojiIds.forEach((id: string) => {
                        text += " " + mapEmojiIdToUnicode(id.trim());
                    });
                }

                return text;
            });
            setMessages(chatTexts);
        });

        socket.on("newMessage", (data: any) => {
            let text = data.chat_and_comments_from_participant || "";
            if (data.emoji_id) text += " " + mapEmojiIdToUnicode(data.emoji_id);
            setMessages((prev) => [...prev, text]);
        });

        socket.on("deleteMessage", (data: any) => {
            setMessages((prev: any) =>
                prev.filter((m: any) => m.participants_chat_and_comment_id !== data.id)
            );
        });

        socket.on("replyMessage", (reply: any) => {
            alert("Admin replied: " + reply.our_reply_to_chat_and_comments_from_participant);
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

        socket.emit("sendMessage", {
            inq_id: inqId,
            boid_soid: boidSoid,
            message: message || undefined,
            emoji_ids: selectedEmojiIds.length ? selectedEmojiIds : undefined,
            emoji_names: selectedEmojiNames.length ? selectedEmojiNames : undefined,
        });

        setMessage("");
        setSelectedEmojiIds([]);
        setSelectedEmojiNames([]);
        setShowPicker(false);
    };

    const addEmoji = (emoji: any) => {
        const numericId = parseInt(emoji.unified, 16);
        const emojiName =
            emoji.shortcodes?.replace(/:/g, "") ||
            emoji.id ||
            emoji.name ||
            emoji.native ||
            "";

        console.log("SELECTED EMOJI:", emojiName);

        setSelectedEmojiIds((prev) => [...prev, numericId]);
        setSelectedEmojiNames((prev) => [...prev, emojiName]);

        setMessage((prev) => prev + emoji.native);
    };

    const handleDelete = (id: number) => {
        socket.emit("deleteMessage", { participants_chat_and_comment_id: id, admin_id: adminid });
    };

    const handleReply = (msg: any) => {
        const replyText = prompt("Enter your reply:");
        if (!replyText) return;
        socket.emit("replyMessage", {
            participants_chat_and_comment_id: msg.participants_chat_and_comment_id,
            admin_id: adminid,
            commentcomment_type_id: 1,
            our_reply_to_chat_and_comments_from_participant: replyText,
            auto_date_time_of_our_reply: new Date(),
        });
    };

    return (
        <div className="flex flex-col h-full relative">
            <div className="flex-1 overflow-y-auto border p-2 mb-2 rounded bg-white">
                {messages.map((msg: any, idx) => (
                    <div key={idx} className="flex justify-between items-center my-1 bg-gray-50 p-2 rounded">
                        <p className="text-sm">{msg.chat_and_comments_from_participant || msg}</p>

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
                                    onClick={() => handleDelete(msg.participants_chat_and_comment_id)}
                                >
                                    Delete
                                </button>
                            </div>
                        )}
                    </div>
                ))}
            </div>


            <div className="flex items-center relative">
                <input
                    type="text"
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Type your message..."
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
