import { useState } from "react";
import { z } from "zod";
import axios from "axios";

const signInschema = z.object({
    email: z.string().min(3, "Email must be at least 3 characters"),
    password: z.string().min(4, "Password must be at least 4 characters"),
});

export default function UserSignin() {
    const [formData, setFormData] = useState({ email: "", password: "" });
    const [errors, setErrors] = useState<{ email?: string; password?: string }>({});
    const [loading, setLoading] = useState(false);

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
                email: fieldErrors.email?.[0],
                password: fieldErrors.password?.[0],
            });
            setLoading(false);
            return;
        }

        setErrors({});
        try {
            const response = await axios.post("http://localhost:5000/api/signin", formData);
            console.log("response: ", response);
            const url = response?.data.url;
            const token = response?.data.token;
            localStorage.setItem("user_token", token);
            window.location.href = url;
        } catch (error: any) {
            setErrors({ email: error.response?.data?.message || "Signin failed" });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex flex-col items-center justify-center min-h-screen bg-gray-50">
            <form onSubmit={handleSubmit} className="bg-white p-6 rounded-xl shadow-md w-80">
                <h2 className="text-xl font-bold mb-4 text-center">User Signin</h2>

                <input
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="Email"
                    className="border w-full p-2 rounded mb-2"
                />
                {errors.email && <p className="text-red-500 text-sm">{errors.email}</p>}

                <input
                    type="password"
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    placeholder="Password"
                    className="border w-full p-2 rounded mb-2"
                />
                {errors.password && <p className="text-red-500 text-sm">{errors.password}</p>}
                {!errors && !loading && <p className="text-green-400 text-sm">User signed in successfully!</p>}

                <button
                    type="submit"
                    disabled={loading}
                    className={`w-full py-2 rounded text-white ${loading ? "bg-gray-400" : "bg-blue-600 hover:bg-blue-700"
                        }`}
                >
                    {loading ? "Signing in..." : "Sign in"}
                </button>
            </form>
        </div>
    );
}
