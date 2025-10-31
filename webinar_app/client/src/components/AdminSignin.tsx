import { useState } from "react";
import { z } from "zod";
import axios from "axios";
import { Link } from "react-router-dom";

const signInschema = z.object({
    admin_user_name: z.string().min(3, "Username must be at least 3 characters"),
    admin_user_pw: z.string().min(3, "Password must be at least 3 characters"),
});

export default function Signin() {
    const [formData, setFormData] = useState({ admin_user_name: "", admin_user_pw: "" });
    const [errors, setErrors] = useState<{ admin_user_name?: string; admin_user_pw?: string }>({});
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
                admin_user_name: fieldErrors.admin_user_name?.[0],
                admin_user_pw: fieldErrors.admin_user_pw?.[0],
            });
            setLoading(false);
            return;
        }

        setErrors({});
        try {
            const response = await axios.post("http://localhost:5000/api/adminSignin", formData);
            const url = response.data.url;
            const token = response?.data.token;
            localStorage.setItem("admin_token", token);
            window.location.href = url;
        } catch (error: any) {
            setErrors({ admin_user_name: error.response?.data?.message || "Signin failed" });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex flex-col items-center justify-center min-h-screen bg-gray-50">
            <form onSubmit={handleSubmit} className="bg-white p-6 rounded-xl shadow-md w-80">
                <h2 className="text-xl font-bold mb-4 text-center">Admin Signin</h2>

                <input
                    name="admin_user_name"
                    value={formData.admin_user_name}
                    onChange={handleChange}
                    placeholder="Username"
                    className="border w-full p-2 rounded mb-2"
                />
                {errors.admin_user_name && <p className="text-red-500 text-sm">{errors.admin_user_name}</p>}

                <input
                    type="password"
                    name="admin_user_pw"
                    value={formData.admin_user_pw}
                    onChange={handleChange}
                    placeholder="Password"
                    className="border w-full p-2 rounded mb-2"
                />
                {errors.admin_user_pw && <p className="text-red-500 text-sm">{errors.admin_user_pw}</p>}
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








