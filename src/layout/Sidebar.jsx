import { useState } from "react";
import { NavLink, useLocation } from "react-router";
import { ChevronRight, Menu, LogOut, Moon, Sun, X, FileText, Users, Building, Hammer, Calendar, AlertCircle, List } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

import { useAppContext } from "../hooks/UseAppContext.jsx";
import { useThemeContext } from "@/hooks/useThemeContext.jsx";
import ConfirmModal from "@/components/ui/ConfirmModal.jsx";

import { scrollbarClasses } from "@/api/utils/styleClasses.js";

const links = [
    { name: "Reports", to: "/", icon: <FileText size={20} /> },
    {
        name: "Members",
        icon: <Users size={20} />,
        children: [
            { name: "View Members", to: "/admins" },
            { name: "Add Admin", to: "/admins/add" },
        ],
    },
    {
        name: "Booths",
        icon: <Building size={20} />,
        children: [
            { name: "Bulk Upload Booths", to: "/booths/bulk-upload" },
            { name: "Update Location", to: "/booths/location-update" },
        ],
    },
    {
        name: "Works",
        icon: <Hammer size={20} />,
        children: [
            { name: "View Works", to: "/works" },
            { name: "Add Work", to: "/works/add" },
        ],
    },
    {
        name: "Events",
        icon: <Calendar size={20} />,
        children: [
            { name: "View Events", to: "/events" },
            { name: "Add Event", to: "/events/add" },
        ],
    },
    {
        name: "Complaints",
        icon: <AlertCircle size={20} />,
        children: [
            { name: "View Complaints", to: "/complaints" },
            { name: "Add Complaint", to: "/complaints/add" },
        ],
    },
    { name: "Logs", to: "/logs", icon: <List size={20} /> },
];

const Sidebar = () => {
    const { logout, user } = useAppContext();
    const { isDark, toggleTheme } = useThemeContext();
    const [openMenus, setOpenMenus] = useState({});

    const [collapsed, setCollapsed] = useState(false);
    const [mobileOpen, setMobileOpen] = useState(false);

    const [logoutConfimationModalOpen, setLogoutConfirmationModalOpen] = useState(false);
    const location = useLocation();

    const toggleMenu = (menu) => setOpenMenus((prev) => ({ ...prev, [menu]: !prev[menu] }));
    const isParentActive = (link) => link.children && link.children.some((child) => location.pathname.startsWith(child.to));

    return (
        <>
            {mobileOpen && <div className="fixed inset-0 bg-black/50 z-40 md:hidden" onClick={() => setMobileOpen(false)} />}

            <div
                className={`fixed top-0 left-0 h-full z-50 flex flex-col bg-gray-800 dark:bg-black transition-all duration-300
        ${collapsed ? "w-16" : "w-64"} md:relative
        ${mobileOpen ? "translate-x-0" : "-translate-x-full"} md:translate-x-0 overflow-hidden ${scrollbarClasses}`}
            >
                <SidebarHeader collapsed={collapsed} setMobileOpen={setMobileOpen} />
                <SidebarNav links={links} collapsed={collapsed} openMenus={openMenus} toggleMenu={toggleMenu} isParentActive={isParentActive} />
                <SidebarFooter
                    collapsed={collapsed}
                    toggleTheme={toggleTheme}
                    setCollapsed={setCollapsed}
                    user={user}
                    isDark={isDark}
                    setLogoutConfirmationModalOpen={setLogoutConfirmationModalOpen}
                />
            </div>

            <button className={!mobileOpen ? "fixed top-4 left-4 z-50 md:hidden text-amber-500" : "hidden"} onClick={() => setMobileOpen(true)}>
                <Menu size={24} />
            </button>

            {logoutConfimationModalOpen && (
                <ConfirmModal title={"Logout Confimation"} message={"Do you really want to log out?"} buttonFor={"Logout"} onConfirm={logout} onCancel={() => setLogoutConfirmationModalOpen(false)} />
            )}
        </>
    );
};

const SidebarHeader = ({ collapsed, setMobileOpen }) => (
    <div className="flex items-center justify-between mt-6 px-4">
        {!collapsed && <h2 className="text-2xl font-bold text-amber-500">Admin Dashboard</h2>}
        <button className="md:hidden text-amber-500" onClick={() => setMobileOpen(false)}>
            <X size={24} />
        </button>
    </div>
);

const SidebarNav = ({ links, collapsed, openMenus, toggleMenu, isParentActive }) => {
    const location = useLocation();

    return (
        <nav
            className="flex flex-col mt-6 gap-1 overflow-y-auto flex-1 px-2
            [&::-webkit-scrollbar]:w-2
            [&::-webkit-scrollbar-track]:bg-transparent
            [&::-webkit-scrollbar-thumb]:bg-gray-600
            [&::-webkit-scrollbar-thumb]:rounded-full
            dark:[&::-webkit-scrollbar-thumb]:bg-zinc-600"
        >
            {links.map((link) =>
                link.children ? (
                    <div key={link.name} className="flex flex-col">
                        <motion.button
                            onClick={() => toggleMenu(link.name.toLowerCase())}
                            className={`flex items-center gap-3 px-3 py-2 w-full transition-colors rounded-md ${
                                isParentActive(link) ? "bg-gray-700 text-white dark:bg-zinc-900" : "text-gray-300 hover:bg-gray-600/50 dark:hover:bg-zinc-600/50"
                            } ${collapsed ? "justify-center" : ""}`}
                            whileHover={{ scale: 1.03 }}
                            transition={{ type: "spring", stiffness: 300 }}
                        >
                            <span className="flex-shrink-0">{link.icon}</span>
                            {!collapsed && <span className="flex-1 text-left">{link.name}</span>}
                            {!collapsed && (
                                <motion.span animate={{ rotate: openMenus[link.name.toLowerCase()] ? 90 : 0 }} transition={{ duration: 0.3 }}>
                                    <ChevronRight size={16} />
                                </motion.span>
                            )}
                        </motion.button>

                        <AnimatePresence initial={false}>
                            {!collapsed && openMenus[link.name.toLowerCase()] && (
                                <motion.div
                                    initial={{ height: 0, opacity: 0 }}
                                    animate={{ height: "auto", opacity: 1 }}
                                    exit={{ height: 0, opacity: 0 }}
                                    transition={{ duration: 0.3 }}
                                    className="ml-5 border-l border-gray-600 dark:border-zinc-700 flex flex-col overflow-hidden"
                                >
                                    {link.children.map((child) => {
                                        const active = location.pathname === child.to;
                                        return (
                                            <NavLink
                                                key={child.name}
                                                to={child.to}
                                                className={`relative flex items-center gap-2 px-4 py-2 text-gray-300 hover:text-white hover:bg-gray-600/50 dark:hover:bg-zinc-600/50 transition-colors ${
                                                    active ? "text-white font-semibold" : ""
                                                }`}
                                            >
                                                {active && <motion.span layoutId="active-line" className="absolute left-0 top-1 bottom-1 w-1 bg-amber-500 rounded-full" />}
                                                <span className="ml-2">{child.name}</span>
                                            </NavLink>
                                        );
                                    })}
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>
                ) : (
                    <NavLink
                        key={link.name}
                        to={link.to}
                        className={({ isActive }) =>
                            `relative flex items-center gap-3 px-3 py-2 transition-colors rounded-md ${
                                isActive ? "bg-gray-700 text-white dark:bg-zinc-900" : "text-gray-300 hover:bg-gray-600/50 dark:hover:bg-zinc-600/50"
                            } ${collapsed ? "justify-center" : ""}`
                        }
                    >
                        <span className="flex-shrink-0">{link.icon}</span>
                        {!collapsed && <span>{link.name}</span>}
                    </NavLink>
                )
            )}
        </nav>
    );
};

const SidebarFooter = ({ collapsed, toggleTheme, setCollapsed, user, isDark, setLogoutConfirmationModalOpen }) => {
    return (
        <div className={`mt-auto border-t border-gray-700 dark:border-zinc-900 py-4 flex flex-col gap-3 ${!collapsed ? "px-3" : "px-2 items-center"}`}>
            {/* Admin section with smooth animations */}
            <AnimatePresence mode="wait">
                {!collapsed && (
                    <motion.div
                        className="flex items-center justify-between bg-gray-600/70 p-2 rounded-md relative"
                        initial={{ opacity: 0, x: -20, scale: 0.9 }}
                        animate={{ opacity: 1, x: 0, scale: 1 }}
                        exit={{ opacity: 0, x: -20, scale: 0.9 }}
                        transition={{ duration: 0.3, ease: "easeOut" }}
                        layout
                    >
                        <div className="flex items-center gap-2 flex-1 min-w-0">
                            <motion.img src="https://i.pravatar.cc/40" alt="User Avatar" className="h-8 w-8 rounded-md flex-shrink-0" layout transition={{ duration: 0.3 }} />
                            <motion.div className="flex flex-col text-gray-200 text-sm flex-1 min-w-0" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.2, delay: 0.1 }}>
                                <p className="font-semibold truncate">{user?.super_admin?.name}</p>
                                <p className="truncate text-xs">{user?.super_admin?.email}</p>
                            </motion.div>
                        </div>

                        {/* Three-dot menu button */}
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Always show action buttons - adjust layout based on collapsed state */}
            <motion.div className={`flex gap-2 ${collapsed ? "flex-col items-center" : "justify-center"}`} layout transition={{ duration: 0.2 }}>
                <motion.button
                    onClick={toggleTheme}
                    className={`flex items-center gap-2 rounded-md transition-colors duration-200
    ${collapsed ? "p-2 justify-center" : "px-3 py-2 text-sm"}
    ${isDark ? "bg-gray-800 hover:bg-gray-700 text-yellow-300" : "bg-yellow-400 hover:bg-yellow-500 text-gray-900"}`}
                    title="Switch Theme"
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                >
                    {isDark ? <Moon size={16} /> : <Sun size={16} />}
                    {!collapsed && <span>{isDark ? "Dark Mode" : "Light Mode"}</span>}
                </motion.button>
                <motion.button
                    onClick={() => setLogoutConfirmationModalOpen(true)}
                    className={`flex items-center gap-1 bg-red-500 hover:bg-red-600 text-white rounded-md transition-colors ${collapsed ? "p-2 justify-center" : "px-3 py-2 text-sm"}`}
                    title="Logout"
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                >
                    <LogOut size={16} />
                    {!collapsed && (
                        <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>
                            Logout
                        </motion.span>
                    )}
                </motion.button>
            </motion.div>

            {/* Collapse button */}
            <motion.button
                onClick={() => setCollapsed((prev) => !prev)}
                className="flex items-center justify-center w-full text-gray-200 bg-gray-600/50 hover:bg-gray-600/70   dark:hover:bg-zinc-600/50 dark:bg-zinc-600 py-2 rounded-md transition-all"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                transition={{ duration: 0.3 }}
            >
                {collapsed ? (
                    <ChevronRight size={16} />
                ) : (
                    <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.2 }}>
                        Collapse
                    </motion.span>
                )}
            </motion.button>
        </div>
    );
};
export default Sidebar;
