import { useEffect, useState } from "react";
import Picker from "@emoji-mart/react";
import data from "@emoji-mart/data";

type Props = {
    socket: any;
    inqId: string;
    boidSoid: string;
    messages: string[];
    setMessages: React.Dispatch<React.SetStateAction<string[]>>;
};

export default function ChatBox({ socket, inqId, boidSoid, messages, setMessages }: Props) {
    const [message, setMessage] = useState("");
    const [showPicker, setShowPicker] = useState(false);
    const [emojiMessage, setEmojiMessage] = useState<boolean>(false)

    useEffect(() => {
        if (!socket) return;

        socket.emit("requestHistory", { inq_id: inqId, boid_soid: boidSoid });

        socket.on("chatHistory", (history: any[]) => {
            const chatTexts = history.map((msg: any) => msg.chat_and_comments_from_participant);
            setMessages(chatTexts);
        });

        socket.on("sendMessage", (data: any) => {
            setMessages((prev) => [...prev, data.chat_and_comments_from_participant]);
        });

        socket.on("newMessage", (data: any) => {
            setMessages((prev) => [...prev, data.chat_and_comments_from_participant]);
        });

        return () => {
            socket.off("sendMessage");
            socket.off("newMessage");
            socket.off("chatHistory")
        };
    }, [socket, inqId, boidSoid]);

    const sendMessage = () => {
        if (!message.trim()) return;

        socket.emit("sendMessage", {
            inq_id: inqId,
            boid_soid: boidSoid,
            chat_and_comments_from_participant: message,
        });

        setMessage("");
    };

    const addEmoji = (emoji: any) => {
        setEmojiMessage(true)
        setMessage((prev) => prev + emoji.native);
    };

    const sendEmoji = () => {
        if (!message.trim()) return;

        socket.emit("sendEmoji", {
            inq_id: inqId,
            boid_soid: boidSoid,
        })

        setMessages((prev) => [...prev, message])
        setMessage("")
        setEmojiMessage(false)
        setShowPicker(false)
    }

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
                    onClick={() => {
                        if (emojiMessage) sendEmoji()
                        else sendMessage()
                    }}
                    className="bg-blue-500 text-white px-4 py-1 rounded-r hover:bg-blue-600"
                >
                    Send
                </button>

                {showPicker && (
                    <div className="absolute bottom-10 right-12 z-10">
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
