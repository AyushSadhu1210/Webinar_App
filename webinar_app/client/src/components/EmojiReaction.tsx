import { useEffect, useState } from "react";
import axios from "axios";

export default function EmojiReactions({ socket, inqId, boidSoid }: any) {
    const [emojis, setEmojis] = useState<any[]>([]);
    const [floatingEmojis, setFloatingEmojis] = useState<any[]>([]);

    useEffect(() => {
        let mounted = true;
        axios.get("http://localhost:5000/api/emojis").then((res) => {
            if (mounted) setEmojis(res.data);
            console.log("emojis: ", emojis)
        });
        return () => {
            mounted = false;
        };
    }, []);


    useEffect(() => {
        if (!socket) return;

        const handleShowEmoji = (data: any) => {
            setFloatingEmojis((prev) => {
                const id = Date.now();
                return [...prev, { id, emoji_id: data.emoji_id }];
            });
        };

        socket.on("showEmoji", handleShowEmoji);

        return () => {
            socket.off("showEmoji", handleShowEmoji);
        };
    }, [socket]);

    useEffect(() => {
        if (floatingEmojis.length > 0) {
            const timer = setTimeout(() => {
                setFloatingEmojis((prev) => prev.slice(1));
            }, 2000);
            return () => clearTimeout(timer);
        }
    }, [floatingEmojis]);

    const handleEmojiClick = (emoji_id: number) => {
        if (!socket) return;
        socket.emit("sendEmoji", { INQ_ID: inqId, BOID_SOID: boidSoid, emoji_id });
        axios.post("http://localhost:5000/api/emoji-click", {
            INQ_ID: inqId,
            BOID_SOID: boidSoid,
            emoji_id,
        });
    };

    return (
        <div className="relative w-full">
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
                {floatingEmojis.map((f) => {
                    const emoji = emojis.find((e) => e.emoji_id === f.emoji_id);
                    if (!emoji) return null;
                    return (
                        <img
                            key={f.id}
                            src={emoji.emoji_image}
                            alt=""
                            className="absolute bottom-0 w-8 h-8 animate-float"
                            style={{ left: `${Math.random() * 80 + 10}%` }}
                        />
                    );
                })}
            </div>


            <div className="absolute bottom-4 left-0 right-0 flex justify-center gap-3">
                {emojis.map((emoji) => (
                    <button
                        key={emoji.emoji_id}
                        onClick={() => handleEmojiClick(emoji.emoji_id)}
                        className="hover:scale-110 transition-transform"
                    >
                        <img src={emoji.emoji_image} alt={emoji.emoji_name} className="w-8 h-8" />
                    </button>
                ))}
            </div>

            <style>{`
        @keyframes floatUp {
          0% { transform: translateY(0); opacity: 1; }
          100% { transform: translateY(-150px); opacity: 0; }
        }
        .animate-float {
          animation: floatUp 2s ease-in-out forwards;
        }
      `}</style>
        </div>
    );
}
