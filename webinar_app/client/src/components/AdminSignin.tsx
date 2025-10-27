import { useState } from "react";
import { z } from "zod";
import axios from "axios";
import { useNavigate, Link } from "react-router-dom";

const signInschema = z.object({
    username: z.string().min(3, "Username must be at least 3 characters"),
    password: z.string().min(6, "Password must be at least 6 characters"),
});

export default function Signin() {
    const [formData, setFormData] = useState({ username: "", password: "" });
    const [errors, setErrors] = useState<{ username?: string; password?: string }>({});
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);

        const result = signInschema.safeParse(formData);
        if (!result.success) {
            const fieldErrors = result.error.flatten().fieldErrors;
            setErrors({
                username: fieldErrors.username?.[0],
                password: fieldErrors.password?.[0],
            });
            setLoading(false);
            return;
        }

        setErrors({});
        try {
            await axios.post("http://localhost:5000/api/signin", formData);
            navigate("/admin_signin");
        } catch (error: any) {
            setErrors({ username: error.response?.data?.message || "Signin failed" });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex flex-col items-center justify-center min-h-screen bg-gray-50">
            <form onSubmit={handleSubmit} className="bg-white p-6 rounded-xl shadow-md w-80">
                <h2 className="text-xl font-bold mb-4 text-center">Admin Signin</h2>

                <input
                    name="username"
                    value={formData.username}
                    onChange={handleChange}
                    placeholder="Username"
                    className="border w-full p-2 rounded mb-2"
                />
                {errors.username && <p className="text-red-500 text-sm">{errors.username}</p>}

                <input
                    type="password"
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    placeholder="Password"
                    className="border w-full p-2 rounded mb-2"
                />
                {errors.password && <p className="text-red-500 text-sm">{errors.password}</p>}
                {!errors && !loading && <p className="text-green-400 text-sm">Admin signed in successfully!</p>}

                <button
                    type="submit"
                    disabled={loading}
                    className={`w-full py-2 rounded text-white ${loading ? "bg-gray-400" : "bg-blue-600 hover:bg-blue-700"
                        }`}
                >
                    {loading ? "Signing in..." : "Sign in"}
                </button>

                <p className="text-sm text-center mt-3">
                    Sign up first?{" "}
                    <Link to="/admin_signup" className="text-blue-600 hover:underline">
                        Sign up
                    </Link>
                </p>
            </form>
        </div>
    );
}
