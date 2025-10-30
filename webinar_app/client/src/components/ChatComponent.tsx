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

        return () => {
            socket.off("chatHistory");
            socket.off("newMessage");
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




    return (
        <div className="flex flex-col h-full relative">
            <div className="flex-1 overflow-y-auto border p-2 mb-2 rounded bg-white">
                {messages.map((msg, idx) => (
                    <p key={idx} className="text-sm my-1">
                        {msg}
                    </p>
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
