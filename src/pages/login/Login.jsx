import toast from "react-hot-toast";
import { MdLock, MdPhone } from "react-icons/md";
import { useNavigate } from "react-router";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { useAppContext } from "@/hooks/UseAppContext";

import { loginSchema } from "@/schema/loginSchema.js";
import { AUTH_ENDPOINTS } from "@/api/utils/endpoints.js";
import axiosPublic from "@/api/axiosSetup/axiosPublic.js";

const Login = () => {
    const { saveUser } = useAppContext();
    const navigate = useNavigate();

    const {
        register,
        handleSubmit,
        formState: { errors, isSubmitting },
        reset,
    } = useForm({
        resolver: zodResolver(loginSchema),
        defaultValues: {
            mobile: "",
            password: "",
        },
    });

    const onSubmit = async (data) => {
        try {
            const res = await axiosPublic.post(AUTH_ENDPOINTS.LOGIN, {
                phone: data.mobile,
                password: data.password,
            });

            if (res.data.status === "success") {
                toast.success(res.data.message);
                saveUser(res.data.data);
                reset();
                navigate("/", { replace: true });
            } else {
                toast.error(res.data.message || "Login failed.");
            }
        } catch (error) {
            toast.error(error.response?.data?.message || error.message || "An unexpected error occurred");
        }
    };

    return (
        <div className="flex h-dvh bg-white dark:bg-fb relative z-10">
            <div className="relative h-full flex-1 flex flex-col gap-10 justify-center items-center">
                {/* Background Grid */}
                <div
                    className="absolute inset-0 top-[-50%] bg-[linear-gradient(to_right,#4f4f4f2e_1px,transparent_1px),linear-gradient(to_bottom,#4f4f4f2e_1px,transparent_1px)] 
          bg-[size:14px_24px] [mask-image:radial-gradient(ellipse_80%_50%_at_50%_0%,#000_70%,transparent_110%)] 
          dark:bg-[linear-gradient(to_right,#4f4f4f2e_1px,transparent_1px),linear-gradient(to_bottom,#8080800a_1px,transparent_110%)] 
          dark:bg-[size:14px_24px] -z-0"
                ></div>

                {/* Login Form */}
                <div className="relative w-full sm:w-[350px] z-10">
                    <form onSubmit={handleSubmit(onSubmit)} className="text-center rounded-2xl px-8 border border-border dark:border-border-dark bg-gray-100 dark:bg-z900">
                        <h1 className="text-text dark:text-text-dark text-3xl mt-10 font-medium whitespace-nowrap text-center">Super-Admin Login</h1>
                        <p className="text-text-secondary dark:text-text-secondary-dark text-md mt-2 pb-6">Please log in to continue</p>

                        {/* Mobile Input */}
                        <div className="flex flex-col">
                            <div className="flex items-center w-full mt-4 bg-card dark:bg-card-dark border border-border dark:border-border-dark h-12 rounded-full overflow-hidden pl-6 gap-2 focus-within:ring-1 focus-within:ring-primary">
                                <MdPhone className="text-primary dark:text-primary-dark" />
                                <input
                                    type="tel"
                                    placeholder="Enter mobile number"
                                    autoComplete="off"
                                    maxLength={10}
                                    {...register("mobile")}
                                    className="bg-transparent text-text dark:text-text-dark placeholder-placeholder dark:placeholder-placeholder-dark outline-none text-sm w-full h-full"
                                />
                            </div>
                            {errors.mobile && <p className="text-red-500 text-xs mt-1 text-left">{errors.mobile.message}</p>}
                        </div>

                        {/* Password Input */}
                        <div className="flex flex-col">
                            <div className="flex items-center mt-4 w-full bg-card dark:bg-card-dark border border-border dark:border-border-dark h-12 rounded-full overflow-hidden pl-6 gap-2 focus-within:ring-1 focus-within:ring-primary">
                                <MdLock size={16} className="text-primary dark:text-primary-dark" />
                                <input
                                    type="password"
                                    placeholder="Password"
                                    autoComplete="off"
                                    {...register("password")}
                                    className="bg-transparent text-text dark:text-text-dark placeholder-placeholder dark:placeholder-placeholder-dark outline-none text-sm w-full h-full"
                                />
                            </div>
                            {errors.password && <p className="text-red-500 text-xs mt-1 text-left">{errors.password.message}</p>}
                        </div>

                        {/* Submit Button */}
                        <button
                            type="submit"
                            disabled={isSubmitting}
                            className="mt-4 mb-11 w-full h-11 rounded-full text-white bg-primary hover:bg-primary-hover transition-opacity disabled:opacity-70"
                        >
                            {isSubmitting ? "Logging in..." : "Login"}
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default Login;
