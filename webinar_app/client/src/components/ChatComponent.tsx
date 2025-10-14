import { useEffect, useState } from "react";

type Props = {
    socket: any;
    inqId: string;
    boidSoid: string;
};

export default function ChatBox({ socket, inqId, boidSoid }: Props) {
    const [message, setMessage] = useState("");
    const [messages, setMessages] = useState<string[]>([]);

    useEffect(() => {
        if (!socket) return;

        socket.on("receiveMessage", (data: any) => {
            setMessages((prev) => [...prev, data.chat_and_comments_from_participant]);
        });

        return () => {
            socket.off("receiveMessage");
        };
    }, [socket]);

    const sendMessage = () => {
        if (!message.trim()) return;
        socket.emit("sendMessage", {
            inq_id: inqId,
            boid_soid: boidSoid,
            chat_and_comments_from_participant: message,
        });
        setMessages((prev) => [...prev, message]);
        setMessage("");
    };

    return (
        <div className="flex flex-col h-full">
            <div className="flex-1 overflow-y-auto border p-2 mb-2 rounded">
                {messages.map((msg, idx) => (
                    <p key={idx} className="text-sm my-1">
                        {msg}
                    </p>
                ))}
            </div>

            <div className="flex">
                <input
                    type="text"
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Type your message..."
                    className="border rounded-l px-2 py-1 flex-grow"
                />
                <button
                    onClick={sendMessage}
                    className="bg-blue-500 text-white px-4 py-1 rounded-r"
                >
                    Send
                </button>
            </div>
        </div>
    );
}
